'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useStore } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Tag,
  CreditCard,
  QrCode,
  User,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { UpiPaymentPanel, UpiPaymentDetails } from '@/components/checkout/UpiPaymentPanel';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, formatPrice, clearCart } = useStore();
  const { user } = useAuth();

  // Contact info
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');

  // Shipping address
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('Chennai');
  const [state, setState] = useState('Tamil Nadu');
  const [pincode, setPincode] = useState('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [upiSettings, setUpiSettings] = useState<UpiPaymentDetails>({
    upiId: 'snehalayaasilks@okaxis',
    payeeName: 'Snehalaya Silks',
  });
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotData, setScreenshotData] = useState('');
  const [utrError, setUtrError] = useState<string | null>(null);

  // Load live payment settings from backend
  React.useEffect(() => {
    fetch('http://localhost:5001/api/payment-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.upiId) {
          setUpiSettings({
            upiId: data.upiId,
            payeeName: data.payeeName || 'Snehalaya Silks',
            customQrImage: data.customQrImage,
            instructions: data.instructions,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Coupon
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const shippingCharge = cartSubtotal > 2000 ? 0 : 250;
  const tax = Math.round((cartSubtotal - discountAmount) * 0.05);
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + shippingCharge + tax);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setValidatingCoupon(true);
    setCouponError(null);

    try {
      const res = await fetch(`http://localhost:5001/api/coupons?code=${encodeURIComponent(couponCode.trim().toUpperCase())}`);
      if (res.ok) {
        const coupons = await res.json();
        const found = Array.isArray(coupons)
          ? coupons.find((c: any) => c.code === couponCode.trim().toUpperCase() && c.status === 'active')
          : null;

        if (found) {
          if (cartSubtotal >= (found.minSpend || 0)) {
            const disc = found.type === 'percentage'
              ? Math.round((cartSubtotal * found.value) / 100)
              : Math.min(cartSubtotal, found.value);
            setAppliedCoupon({ code: found.code, discount: disc });
          } else {
            setCouponError(`Requires minimum spend of ₹${found.minSpend.toLocaleString('en-IN')}`);
          }
        } else {
          setCouponError('Invalid or expired coupon code.');
        }
      }
    } catch {
      setCouponError('Unable to verify coupon.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setErrorMessage('Please provide your name, email, and phone number.');
      return;
    }

    if (!addressLine1.trim() || !city.trim() || !pincode.trim() || pincode.replace(/\D/g, '').length < 6) {
      setErrorMessage('Please provide a complete shipping address and 6-digit pincode.');
      return;
    }

    if (paymentMethod === 'UPI') {
      if (!utrNumber || utrNumber.trim().length < 6) {
        setUtrError('Please enter your 12-digit UPI Transaction ID (UTR) to confirm your order.');
        setErrorMessage('UPI Transaction ID (UTR) is required to verify your payment.');
        return;
      }
    }
    setUtrError(null);

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const itemsPayload = cart.map((item) => ({
        productId: item.product.id,
        name: item.product.title,
        title: item.product.title,
        image: item.product.image,
        category: item.product.tag || 'Kanchipuram Silk',
        price: item.product.price,
        quantity: item.quantity,
      }));

      const payload = {
        customerId: user?.email || '',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        customerAddress: {
          name: customerName.trim(),
          phone: customerPhone.trim(),
          line1: addressLine1.trim(),
          line2: addressLine2.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          country: 'India',
        },
        shippingAddress: {
          name: customerName.trim(),
          phone: customerPhone.trim(),
          line1: addressLine1.trim(),
          line2: addressLine2.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          country: 'India',
        },
        items: itemsPayload,
        products: itemsPayload,
        paymentMethod: paymentMethod === 'UPI' ? 'UPI' : paymentMethod === 'Card' ? 'Credit / Debit Card' : 'Cash on Delivery',
        paymentStatus: paymentMethod === 'UPI' ? 'Pending Verification' : paymentMethod === 'COD' ? 'pending' : 'paid',
        utr: paymentMethod === 'UPI' ? utrNumber.trim() : undefined,
        screenshot: paymentMethod === 'UPI' ? screenshotData : undefined,
        couponCode: appliedCoupon?.code || '',
        notes: paymentMethod === 'UPI'
          ? `Customer paid via UPI. UTR: ${utrNumber.trim()}`
          : 'Handloom Saree Order placed on storefront',
      };

      const res = await fetch('http://localhost:5001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to place order.');
      }

      setPlacedOrder(data.order || { orderId: data.orderId || 'SNH-ORD-CONFIRMED' });
      clearCart();
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong while routing your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#242220] flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        {placedOrder ? (
          <div className="p-8 sm:p-12 text-center bg-white rounded-3xl border border-[#DFBD4F]/40 shadow-xl max-w-xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-heading font-semibold uppercase tracking-[0.25em] text-[#B89746] block">
                SANCTUM ORDER VERIFIED
              </span>
              <h1 className="font-heading text-3xl text-[#3B0810] mt-1">
                Order Placed Successfully!
              </h1>
              <p className="text-xs text-[#59524B] max-w-md mx-auto mt-2 leading-relaxed">
                Thank you, {customerName}. Your handloom silk order has been received. {paymentMethod === 'UPI' ? "We'll confirm your UPI payment shortly and notify you once approved." : "Your loom reservation is confirmed."}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7DDCA] text-left space-y-2 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-[#F0EAE1]">
                <span className="text-[#8C8479] uppercase font-bold text-[10px]">Order ID:</span>
                <span className="font-mono font-bold text-[#5C0A19] text-base">
                  {placedOrder.orderId || placedOrder.id}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#8C8479]">Logistics:</span>
                <span className="font-semibold text-[#1A1A1A] flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#B89746]" /> BlueDart Insured Air Express
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#8C8479]">Grand Total:</span>
                <span className="font-extrabold text-[#5C0A19] text-base">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <Link
                href="/account?tab=orders"
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] text-white font-heading text-xs uppercase font-bold tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <span>Track in My Orders</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DFBD4F]" />
              </Link>
              <Link
                href="/collections"
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#D5CEC4] text-[#242220] hover:bg-[#FAF8F5] font-heading text-xs uppercase font-bold tracking-wider transition-colors"
              >
                Continue Browsing
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <span className="text-[10px] font-heading font-semibold uppercase tracking-[0.25em] text-[#B89746] block">
                SNEHALAYAA SILKS BOUTIQUE
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl text-[#3B0810] mt-1">
                Checkout &amp; Loom Reservation
              </h1>
            </div>

            {cart.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-[#E7DDCA] space-y-4">
                <ShoppingBag className="w-12 h-12 text-[#B89746] mx-auto opacity-40" />
                <h3 className="font-heading text-xl text-[#1A1A1A]">Your shopping bag is empty</h3>
                <p className="text-xs text-[#59524B]">Add a timeless Kanchipuram drape to proceed.</p>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#5C0A19] text-white font-heading text-xs uppercase font-bold"
                >
                  Explore Collections
                </Link>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Contact, Shipping, Payment */}
                <div className="lg:col-span-7 space-y-6">
                  {errorMessage && (
                    <div className="p-3 rounded-xl bg-[#5C1A2B]/10 border border-[#9E1B2C]/30 text-[#9E1B2C] text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* 1. Contact Details */}
                  <div className="p-5 bg-white rounded-2xl border border-[#E7DDCA] space-y-3 shadow-2xs">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C0A19] flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#B89746]" /> 1. Patron Details
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#59524B] mb-1">Name *</label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#59524B] mb-1">Mobile *</label>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#59524B] mb-1">Email *</label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Delivery Address */}
                  <div className="p-5 bg-white rounded-2xl border border-[#E7DDCA] space-y-3 shadow-2xs">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C0A19] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#B89746]" /> 2. Delivery Address
                    </span>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#59524B] mb-1">Door / Flat / Street *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 24, Temple Avenue"
                          value={addressLine1}
                          onChange={(e) => setAddressLine1(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-[#59524B] mb-1">City *</label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#59524B] mb-1">State *</label>
                          <input
                            type="text"
                            required
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#59524B] mb-1">Pincode *</label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs font-mono outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Payment Selection */}
                  <div className="p-5 bg-white rounded-2xl border border-[#E7DDCA] space-y-3 shadow-2xs">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C0A19] flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-[#B89746]" /> 3. Payment Method
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('UPI')}
                        className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'UPI' ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]' : 'border-[#DDD4C4] bg-[#FAF8F5]'
                        }`}
                      >
                        <QrCode className="w-5 h-5 text-[#B89746]" />
                        <span>UPI / QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('Card')}
                        className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'Card' ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]' : 'border-[#DDD4C4] bg-[#FAF8F5]'
                        }`}
                      >
                        <CreditCard className="w-5 h-5 text-[#B89746]" />
                        <span>Card / NetBank</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('COD');
                          setUtrError(null);
                        }}
                        className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'COD' ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]' : 'border-[#DDD4C4] bg-[#FAF8F5]'
                        }`}
                      >
                        <Truck className="w-5 h-5 text-[#B89746]" />
                        <span>COD Express</span>
                      </button>
                    </div>

                    {/* DYNAMIC UPI / QR PAYMENT PANEL */}
                    {paymentMethod === 'UPI' && (
                      <UpiPaymentPanel
                        grandTotal={grandTotal}
                        orderReferenceId={`SNH-${Date.now().toString().slice(-6)}`}
                        utr={utrNumber}
                        onUtrChange={(val) => {
                          setUtrNumber(val);
                          if (val.trim().length >= 6) setUtrError(null);
                        }}
                        screenshot={screenshotData}
                        onScreenshotChange={setScreenshotData}
                        error={utrError}
                        upiSettings={upiSettings}
                      />
                    )}
                  </div>
                </div>

                {/* Right: Items, Coupon, Price Card */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Cart review */}
                  <div className="p-5 bg-white rounded-2xl border border-[#E7DDCA] space-y-3 shadow-2xs">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#9A9A9A]">
                      Your Bag ({cart.length} Saree Drapes)
                    </span>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF8F5] border border-[#EFE8E4]">
                          <img src={item.product.image} alt={item.product.title} className="w-12 h-14 object-cover rounded-lg border border-[#E8DDD5] shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs text-[#1A1A1A] truncate">{item.product.title}</p>
                            <p className="text-[10px] text-[#8A6A1F]">{item.product.tag}</p>
                            <p className="text-[11px] font-bold text-[#5C0A19] mt-0.5">
                              Qty: {item.quantity} • {formatPrice(item.product.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Coupon card */}
                  <div className="p-4 bg-white rounded-2xl border border-[#E7DDCA] shadow-2xs">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Promo coupon (e.g. SNEHA10)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="flex-1 h-10 px-3 rounded-xl bg-[#FAF8F5] border border-[#DDD4C4] focus:border-[#5C0A19] text-xs uppercase font-mono outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={validatingCoupon || !couponCode.trim()}
                        className="px-4 h-10 rounded-xl bg-[#FAF5F2] hover:bg-[#EFE8E4] border border-[#E8DDD5] text-xs font-bold text-[#5C0A19] cursor-pointer disabled:opacity-40"
                      >
                        {validatingCoupon ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                    {appliedCoupon && (
                      <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 flex items-center gap-1">
                        <Tag className="w-3 h-3" /> Coupon &ldquo;{appliedCoupon.code}&rdquo; applied: -₹{appliedCoupon.discount.toLocaleString('en-IN')}
                      </p>
                    )}
                    {couponError && <p className="text-[11px] text-rose-600 mt-1">{couponError}</p>}
                  </div>

                  {/* Price breakdown */}
                  <div className="p-5 bg-white rounded-2xl border border-[#E7DDCA] space-y-2 text-xs shadow-2xs">
                    <div className="flex justify-between text-[#59524B]">
                      <span>Estimated Subtotal:</span>
                      <span className="font-semibold text-[#1A1A1A]">{formatPrice(cartSubtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Coupon Savings:</span>
                        <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#59524B]">
                      <span>Handloom GST (5%):</span>
                      <span>₹{tax.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-[#59524B]">
                      <span>Air Express Shipping:</span>
                      <span className="text-emerald-700 font-semibold">{shippingCharge === 0 ? 'COMPLIMENTARY' : `₹${shippingCharge}`}</span>
                    </div>
                    <div className="pt-2 border-t border-[#F0EAE1] flex justify-between font-extrabold text-base text-[#5C0A19]">
                      <span>Grand Total:</span>
                      <span>{formatPrice(grandTotal)}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-3 h-12 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] disabled:opacity-50 text-white font-heading text-xs uppercase font-bold tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[#DFBD4F]" />
                          <span>Reserving Saree in Loom...</span>
                        </>
                      ) : (
                        <>
                          <span>Confirm Handloom Order • {formatPrice(grandTotal)}</span>
                          <ArrowRight className="w-4 h-4 text-[#DFBD4F]" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

