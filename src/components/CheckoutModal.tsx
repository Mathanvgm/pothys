'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  Truck,
  CreditCard,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Tag,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  MapPin,
  User,
  Phone,
  Mail,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import { OrderSuccessDialog, OrderSuccessDetails } from '@/components/OrderSuccessDialog';
import { UpiPaymentPanel, UpiPaymentDetails } from '@/components/checkout/UpiPaymentPanel';
import Link from 'next/link';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess?: (order: OrderSuccessDetails) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onOrderSuccess }) => {
  const { cart, cartSubtotal, formatPrice, clearCart } = useStore();
  const { user, isLoggedIn } = useAuth();

  // References for scrolling & focus control
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);

  // Field element references for smooth error scrolling & focus
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const addressInputRef = useRef<HTMLInputElement | null>(null);
  const cityInputRef = useRef<HTMLInputElement | null>(null);
  const stateInputRef = useRef<HTMLInputElement | null>(null);
  const pincodeInputRef = useRef<HTMLInputElement | null>(null);

  // Contact info
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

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
  useEffect(() => {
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

  // Autofill user details if signed in
  useEffect(() => {
    if (user) {
      if (!customerName && user.name) setCustomerName(user.name);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
      if (!customerPhone && user.phone) setCustomerPhone(user.phone);

      const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      if (defaultAddr) {
        if (!addressLine1 && defaultAddr.addressLine1) setAddressLine1(defaultAddr.addressLine1);
        if (!addressLine2 && defaultAddr.addressLine2) setAddressLine2(defaultAddr.addressLine2);
        if (!city && defaultAddr.city) setCity(defaultAddr.city);
        if (!state && defaultAddr.state) setState(defaultAddr.state);
        if (!pincode && defaultAddr.pincode) setPincode(defaultAddr.pincode);
      }
    }
  }, [user]);

  // Coupon
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  // Reset state when modal opens, lock background scroll & pause Lenis
  useEffect(() => {
    if (isOpen) {
      setPlacedOrder(null);
      setErrorMessage(null);
      setFieldErrors({});

      // Lock background scrolling on html & body
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      // Focus first input automatically for comfortable keyboard navigation
      const focusTimer = setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);

      // Keyboard handler (Escape to close, Space / PageUp / PageDown to scroll modal body)
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (!isSubmitting) {
            onClose();
          }
        } else if (e.key === 'PageDown' && scrollBodyRef.current) {
          scrollBodyRef.current.scrollTop += 260;
        } else if (e.key === 'PageUp' && scrollBodyRef.current) {
          scrollBodyRef.current.scrollTop -= 260;
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      // Forward wheel scrolling from header and footer to the scrollable modal body
      const handleHeaderFooterWheel = (e: WheelEvent) => {
        if (scrollBodyRef.current) {
          scrollBodyRef.current.scrollTop += e.deltaY;
        }
      };

      const headerEl = headerRef.current;
      const footerEl = footerRef.current;
      if (headerEl) headerEl.addEventListener('wheel', handleHeaderFooterWheel, { passive: true });
      if (footerEl) footerEl.addEventListener('wheel', handleHeaderFooterWheel, { passive: true });

      return () => {
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;
        window.removeEventListener('keydown', handleKeyDown);
        clearTimeout(focusTimer);
        if (headerEl) headerEl.removeEventListener('wheel', handleHeaderFooterWheel);
        if (footerEl) footerEl.removeEventListener('wheel', handleHeaderFooterWheel);
      };
    }
  }, [isOpen, onClose]);

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const shippingCharge = cart.length === 0 ? 0 : cartSubtotal >= 5000 ? 0 : 250;
  const tax = cart.length === 0 ? 0 : Math.round((cartSubtotal - discountAmount) * 0.05);
  const grandTotal = cart.length === 0 ? 0 : Math.max(0, cartSubtotal - discountAmount + shippingCharge + tax);

  // Validate and apply coupon via API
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
            setCouponError(null);
          } else {
            setCouponError(`Requires minimum spend of ₹${found.minSpend.toLocaleString('en-IN')}`);
          }
        } else {
          setCouponError('Invalid or expired coupon code.');
        }
      } else {
        // Fallback test code
        if (couponCode.trim().toUpperCase() === 'SNEHA10') {
          setAppliedCoupon({ code: 'SNEHA10', discount: Math.round(cartSubtotal * 0.1) });
        } else {
          setCouponError('Invalid or expired coupon code.');
        }
      }
    } catch {
      setCouponError('Unable to verify coupon currently.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Visible inline field validations
    const errors: Record<string, string> = {};
    if (!customerName.trim()) errors.name = 'Full name is required';
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length !== 10) {
      errors.phone = '10-digit mobile number is required';
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      errors.email = 'Valid email address is required';
    }
    if (!addressLine1.trim()) errors.address = 'Street address is required';
    if (!city.trim()) errors.city = 'City is required';
    if (!state.trim()) errors.state = 'State is required';
    if (!pincode.trim() || pincode.replace(/\D/g, '').length !== 6) {
      errors.pincode = '6-digit pincode is required';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage('Please correct the highlighted fields before placing your order.');

      // Scroll to and focus the first invalid field
      if (errors.name && nameInputRef.current) {
        nameInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nameInputRef.current.focus();
      } else if (errors.phone && phoneInputRef.current) {
        phoneInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        phoneInputRef.current.focus();
      } else if (errors.email && emailInputRef.current) {
        emailInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        emailInputRef.current.focus();
      } else if (errors.address && addressInputRef.current) {
        addressInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        addressInputRef.current.focus();
      } else if (errors.city && cityInputRef.current) {
        cityInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        cityInputRef.current.focus();
      } else if (errors.state && stateInputRef.current) {
        stateInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        stateInputRef.current.focus();
      } else if (errors.pincode && pincodeInputRef.current) {
        pincodeInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        pincodeInputRef.current.focus();
      }

      return;
    }

    if (cart.length === 0) {
      setErrorMessage('Your shopping bag is empty.');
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

    setFieldErrors({});
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Map cart items into validated structure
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
        paymentMethod: paymentMethod === 'UPI' ? 'UPI' : paymentMethod === 'Card' ? 'Card / NetBank' : 'COD Express',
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to place order.');
      }

      // Order placed successfully!
      const finalOrderId = data.orderId || data.order?.orderId || `SILK-${Math.floor(100000 + Math.random() * 900000)}`;
      const finalOrder: OrderSuccessDetails = {
        orderId: finalOrderId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        totalAmount: grandTotal,
        paymentMethod: payload.paymentMethod,
        shippingAddress: {
          line1: payload.shippingAddress.line1,
          city: payload.shippingAddress.city,
          state: payload.shippingAddress.state,
          pincode: payload.shippingAddress.pincode,
        },
      };

      // Save order in existing orders store so it appears under "My Orders" immediately
      try {
        const storedOrders = localStorage.getItem('snehalayaa_user_orders');
        const orderList = storedOrders ? JSON.parse(storedOrders) : [];
        orderList.unshift({
          id: finalOrderId,
          orderNumber: finalOrderId,
          date: new Date().toISOString().slice(0, 10),
          total: grandTotal,
          status: 'Confirmed',
          trackingNumber: data.order?.trackingNumber || `BD-${Math.floor(10000000 + Math.random() * 90000000)}`,
          courier: 'BlueDart Air Express',
          orderBill: {
            subtotal: cartSubtotal,
            discount: discountAmount,
            tax,
            shipping: shippingCharge,
            total: grandTotal,
            paymentMethod: payload.paymentMethod,
            paymentStatus: payload.paymentMethod.includes('COD') ? 'Pending' : 'Paid',
          },
          items: itemsPayload.map((it: any) => ({
            productId: it.productId,
            title: it.name || it.title,
            price: `₹${(it.price || 0).toLocaleString('en-IN')}`,
            image: it.image,
            quantity: it.quantity,
          })),
        });
        localStorage.setItem('snehalayaa_user_orders', JSON.stringify(orderList));
      } catch (storageErr) {
        console.warn('Orders storage cache notice:', storageErr);
      }

      // Clear cart
      clearCart();

      // Reset form states
      setCouponCode('');
      setAppliedCoupon(null);
      setCouponError(null);
      setFieldErrors({});
      setErrorMessage(null);

      // Close the checkout modal and notify parent
      onClose();
      if (onOrderSuccess) {
        onOrderSuccess(finalOrder);
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setErrorMessage("We couldn't place your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999999] overflow-hidden select-none flex items-center justify-center p-0 sm:p-4 md:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="relative w-full max-w-none sm:max-w-[760px] h-[100vh] sm:h-auto sm:max-h-[calc(100vh-32px)] sm:max-h-[calc(100dvh-32px)] flex flex-col bg-[#FAF8F5] rounded-none sm:rounded-[24px] border-0 sm:border border-[#DFBD4F]/40 shadow-2xl overflow-hidden z-10 text-[#242220] font-sans"
          >
            {/* Modal Header (Zone A - Fixed) */}
            <header
              ref={headerRef}
              className="shrink-0 px-5 sm:px-6 py-4 bg-gradient-to-r from-[#5C0A19] to-[#380710] text-white flex items-center justify-between border-b border-[#DFBD4F]/30"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#DFBD4F]/20 border border-[#DFBD4F]/40 flex items-center justify-center text-[#DFBD4F] shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-heading text-lg sm:text-xl font-normal text-[#FAF8F5] leading-tight">
                    Secure Silk Checkout
                  </h2>
                  <p className="text-[11px] text-[#DFBD4F]/90 mt-0.5">
                    Direct from master weavers in Kanchipuram
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close checkout"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* CHECKOUT FORM */}
            <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Scrollable Form Body (Zone B) */}
              <div
                ref={scrollBodyRef}
                data-lenis-prevent
                data-lenis-prevent-wheel
                data-lenis-prevent-touch
                onWheel={(e) => e.stopPropagation()}
                className="checkout-modal-body flex-1 overflow-y-auto min-h-0 checkout-scrollbar p-5 sm:p-6 pb-8 space-y-6 overscroll-contain touch-pan-y"
              >
                  {/* Alert Notification */}
                  {errorMessage && (
                    <div className="p-3.5 rounded-xl bg-[#5C1A2B]/10 border border-[#9E1B2C]/30 text-[#9E1B2C] text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Section 1: Customer Contact */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C0A19]">
                      <User className="w-3.5 h-3.5 text-[#B89746]" />
                      <span>1. Patron Contact Details</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-medium text-[#59524B]">
                          Full Name *
                        </label>
                        <input
                          ref={nameInputRef}
                          type="text"
                          required
                          placeholder="e.g. Ananya Raman"
                          value={customerName}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
                          }}
                          className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                            fieldErrors.name ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                          } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                        />
                        {fieldErrors.name && (
                          <span className="text-[10px] text-rose-600 block">{fieldErrors.name}</span>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-medium text-[#59524B]">
                          Mobile Number *
                        </label>
                        <input
                          ref={phoneInputRef}
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="10-digit mobile"
                          value={customerPhone}
                          onChange={(e) => {
                            setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                            if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: '' }));
                          }}
                          className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                            fieldErrors.phone ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                          } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                        />
                        {fieldErrors.phone && (
                          <span className="text-[10px] text-rose-600 block">{fieldErrors.phone}</span>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-medium text-[#59524B]">
                          Email Address *
                        </label>
                        <input
                          ref={emailInputRef}
                          type="email"
                          required
                          placeholder="e.g. ananya@domain.com"
                          value={customerEmail}
                          onChange={(e) => {
                            setCustomerEmail(e.target.value);
                            if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                          }}
                          className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                            fieldErrors.email ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                          } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                        />
                        {fieldErrors.email && (
                          <span className="text-[10px] text-rose-600 block">{fieldErrors.email}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Delivery Address */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE8E4]">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C0A19]">
                      <MapPin className="w-3.5 h-3.5 text-[#B89746]" />
                      <span>2. Handloom Dispatch Address</span>
                    </div>

                    <div className="space-y-3.5 sm:space-y-4">
                      {/* House / Flat (full width) */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-medium text-[#59524B]">
                          House / Flat / Building / Street *
                        </label>
                        <input
                          ref={addressInputRef}
                          type="text"
                          required
                          placeholder="Door number, street name, apartment details"
                          value={addressLine1}
                          onChange={(e) => {
                            setAddressLine1(e.target.value);
                            if (fieldErrors.address) setFieldErrors(prev => ({ ...prev, address: '' }));
                          }}
                          className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                            fieldErrors.address ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                          } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                        />
                        {fieldErrors.address && (
                          <span className="text-[10px] text-rose-600 block">{fieldErrors.address}</span>
                        )}
                      </div>

                      {/* Locality, City, State, Pincode in a responsive grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-3.5 sm:gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-medium text-[#59524B]">
                            Locality / Area
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Alwarpet, Boat Club Road"
                            value={addressLine2}
                            onChange={(e) => setAddressLine2(e.target.value)}
                            className="checkout-input w-full h-12 px-3.5 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-medium text-[#59524B]">
                            City *
                          </label>
                          <input
                            ref={cityInputRef}
                            type="text"
                            required
                            value={city}
                            onChange={(e) => {
                              setCity(e.target.value);
                              if (fieldErrors.city) setFieldErrors(prev => ({ ...prev, city: '' }));
                            }}
                            className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                              fieldErrors.city ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                            } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                          />
                          {fieldErrors.city && (
                            <span className="text-[10px] text-rose-600 block">{fieldErrors.city}</span>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-medium text-[#59524B]">
                            State *
                          </label>
                          <input
                            ref={stateInputRef}
                            type="text"
                            required
                            value={state}
                            onChange={(e) => {
                              setState(e.target.value);
                              if (fieldErrors.state) setFieldErrors(prev => ({ ...prev, state: '' }));
                            }}
                            className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                              fieldErrors.state ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                            } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none transition-colors box-border`}
                          />
                          {fieldErrors.state && (
                            <span className="text-[10px] text-rose-600 block">{fieldErrors.state}</span>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-medium text-[#59524B]">
                            Pincode *
                          </label>
                          <input
                            ref={pincodeInputRef}
                            type="text"
                            required
                            maxLength={6}
                            placeholder="600028"
                            value={pincode}
                            onChange={(e) => {
                              setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                              if (fieldErrors.pincode) setFieldErrors(prev => ({ ...prev, pincode: '' }));
                            }}
                            className={`checkout-input w-full h-12 px-3.5 rounded-xl bg-white border ${
                              fieldErrors.pincode ? 'border-rose-500 ring-1 ring-rose-500' : 'border-[#DDD4C4]'
                            } focus:border-[#5C0A19] text-base sm:text-xs text-[#242220] outline-none font-mono transition-colors box-border`}
                          />
                          {fieldErrors.pincode && (
                            <span className="text-[10px] text-rose-600 block">{fieldErrors.pincode}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Coupon Code */}
                  <div className="pt-4 border-t border-[#EFE8E4] space-y-1.5">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="ENTER PROMO COUPON (E.G. SNEHA10)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="checkout-input flex-1 h-12 px-3.5 rounded-xl bg-white border border-[#DDD4C4] focus:border-[#5C0A19] text-base sm:text-xs uppercase font-mono text-[#242220] outline-none box-border"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={validatingCoupon || !couponCode.trim()}
                        className="w-full sm:w-28 h-12 rounded-xl bg-[#FAF5F2] hover:bg-[#EFE8E4] border border-[#E8DDD5] text-xs font-bold text-[#5C0A19] cursor-pointer disabled:opacity-40 transition-colors shrink-0 flex items-center justify-center"
                      >
                        {validatingCoupon ? <Loader2 className="w-4 h-4 animate-spin text-[#5C0A19]" /> : 'Apply'}
                      </button>
                    </div>
                    {appliedCoupon && (
                      <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1.5 pt-0.5">
                        <Tag className="w-3.5 h-3.5" /> Coupon &ldquo;{appliedCoupon.code}&rdquo; applied: -₹{appliedCoupon.discount.toLocaleString('en-IN')}
                      </p>
                    )}
                    {couponError && (
                      <p className="text-[11px] text-rose-600 pt-0.5">{couponError}</p>
                    )}
                  </div>

                  {/* Section 4: Payment Method */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE8E4]">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#5C0A19]">
                      3. Payment Selection
                    </span>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('UPI')}
                        className={`h-16 px-1.5 sm:px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'UPI'
                            ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]'
                            : 'border-[#DDD4C4] bg-white text-[#59524B] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <QrCode className="w-4 h-4 text-[#B89746] shrink-0" />
                        <span className="text-[10px] sm:text-xs leading-none">UPI / QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('Card')}
                        className={`h-16 px-1.5 sm:px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'Card'
                            ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]'
                            : 'border-[#DDD4C4] bg-white text-[#59524B] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-[#B89746] shrink-0" />
                        <span className="text-[10px] sm:text-xs leading-none truncate max-w-full">Card / NetBank</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('COD');
                          setUtrError(null);
                        }}
                        className={`h-16 px-1.5 sm:px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === 'COD'
                            ? 'border-[#5C0A19] bg-[#5C0A19]/5 text-[#5C0A19] ring-1 ring-[#5C0A19]'
                            : 'border-[#DDD4C4] bg-white text-[#59524B] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <Truck className="w-4 h-4 text-[#B89746] shrink-0" />
                        <span className="text-[10px] sm:text-xs leading-none">COD Express</span>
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

                  {/* Section 5: Order Summary */}
                  <div className="p-4 bg-white rounded-2xl border border-[#E7DDCA] space-y-2 text-xs">
                    <div className="flex justify-between items-baseline text-[#59524B]">
                      <span>Items Subtotal ({cart.length} {cart.length === 1 ? 'drape' : 'drapes'}):</span>
                      <span className="font-semibold text-[#1A1A1A]">{formatPrice(cartSubtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between items-baseline text-emerald-700">
                        <span>Discount:</span>
                        <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-baseline text-[#59524B]">
                      <span>Handloom Silk GST (5%):</span>
                      <span className="font-semibold text-[#1A1A1A]">₹{tax.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-baseline text-[#59524B]">
                      <span>Air Express Shipping:</span>
                      <span className="text-emerald-700 font-semibold">{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}</span>
                    </div>
                    <div className="pt-3 border-t border-[#F0EAE1] flex justify-between items-baseline">
                      <span className="font-bold text-sm text-[#242220]">Total Amount Payable:</span>
                      <span className="font-extrabold text-lg sm:text-xl text-[#5C0A19]">{formatPrice(grandTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Fixed Non-Overlapping Footer (Zone C) */}
                <div
                  ref={footerRef}
                  className="shrink-0 px-5 sm:px-6 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] bg-[#FAF8F5] border-t border-[#E7DDCA] shadow-[0_-4px_12px_rgba(0,0,0,0.04)]"
                >
                  <button
                    type="submit"
                    disabled={isSubmitting || cart.length === 0}
                    className="w-full h-12 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] disabled:opacity-50 disabled:cursor-not-allowed text-white font-heading text-xs uppercase font-bold tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#DFBD4F]" />
                        <span>Placing your order...</span>
                      </>
                    ) : cart.length === 0 ? (
                      <span>Shopping Bag is Empty • Add a Saree First</span>
                    ) : (
                      <>
                        <span>Place Handloom Order • {formatPrice(grandTotal)}</span>
                        <ArrowRight className="w-4 h-4 text-[#DFBD4F]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
  );
};

export default CheckoutModal;
