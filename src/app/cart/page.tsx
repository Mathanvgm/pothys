'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useStore } from '@/context/StoreContext';
import { CheckoutModal } from '@/components/CheckoutModal';
import { OrderSuccessDialog, OrderSuccessDetails } from '@/components/OrderSuccessDialog';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';

export default function CartPage() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderSuccessDetails | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const {
    cart,
    cartCount,
    cartSubtotal,
    formatPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const parsePrice = (priceVal: string | number): number => {
    if (typeof priceVal === 'number') return priceVal;
    const cleaned = String(priceVal).replace(/[^0-9.]/g, '');
    return parseFloat(cleaned) || 0;
  };

  const validCart = cart.filter((item) => !!item?.product?.id);
  const discountAmount = 0;
  const shippingCharge = cartSubtotal >= 5000 ? 0 : 250;
  const tax = Math.round(cartSubtotal * 0.05);
  const grandTotal = Math.max(0, cartSubtotal + shippingCharge + tax);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#242220]">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb / Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#B89746] font-semibold mb-2">
            <Link href="/" className="hover:underline">Home</Link>
            <span>/</span>
            <span>Shopping Bag</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl text-[#380710]">
            Your Shopping Bag
          </h1>
          <p className="text-xs sm:text-sm text-[#59524B] mt-1">
            {cartCount} {cartCount === 1 ? 'handloom drape' : 'handloom drapes'} in your selection
          </p>
        </div>

        {validCart.length === 0 ? (
          /* Empty Bag State */
          <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E7DDCA] shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#FAF5F0] border border-[#DFBD4F]/40 flex items-center justify-center text-[#B89746] mx-auto mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-heading text-2xl text-[#380710] mb-2">
              Your bag is empty
            </h2>
            <p className="text-xs text-[#59524B] mb-6 leading-relaxed">
              Explore our curated handloom Kanchipuram silk sarees and select an heirloom piece for your wardrobe.
            </p>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] text-white font-heading text-xs uppercase font-bold tracking-wider transition-colors shadow-sm"
            >
              <span>Explore Collections</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#DFBD4F]" />
            </Link>
          </div>
        ) : (
          /* Cart Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-3xl border border-[#E7DDCA] p-4 sm:p-6 shadow-sm divide-y divide-[#F0EAE1]">
                {validCart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-24 h-28 sm:w-28 sm:h-32 rounded-2xl overflow-hidden bg-[#F5EFE3] shrink-0 border border-[#E5E0D8]">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-heading text-base sm:text-lg text-[#242220] leading-snug">
                            {product.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Remove ${product.title}`}
                            className="text-gray-400 hover:text-[#9E1B2C] p-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {product.tag && (
                          <span className="inline-block mt-1 text-[11px] font-semibold text-[#B89746] uppercase tracking-wider">
                            {product.tag}
                          </span>
                        )}
                      </div>

                      {/* Quantity & Item Subtotal */}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#F5EFE3]">
                        {/* Quantity Controller */}
                        <div className="flex items-center border border-[#D5CEC4] rounded-full bg-[#FAF7F0] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            className="w-8 h-8 flex items-center justify-center text-[#242220] hover:bg-[#DFBD4F]/20 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-[#1A1A1A]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            className="w-8 h-8 flex items-center justify-center text-[#242220] hover:bg-[#DFBD4F]/20 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <div className="text-base font-bold text-[#5C0A19]">
                            {formatPrice(parsePrice(product.price) * quantity)}
                          </div>
                          {quantity > 1 && (
                            <div className="text-[11px] text-[#8C8479]">
                              {formatPrice(product.price)} each
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Assurance Banner */}
              <div className="p-4 rounded-2xl bg-[#5C0A19]/5 border border-[#5C0A19]/15 flex items-center gap-3 text-xs text-[#5C0A19]">
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#B89746]" />
                <span>
                  Every Snehalayaa drape is certified by Silk Mark India with complimentary insured BlueDart air shipping &amp; hand-stitched fall-pico edging.
                </span>
              </div>
            </div>

            {/* Right: Order Summary Card */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl border border-[#E7DDCA] p-6 shadow-sm space-y-5 sticky top-24">
                <h2 className="font-heading text-lg text-[#380710] border-b border-[#F0EAE1] pb-3">
                  Order Summary
                </h2>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-[#59524B]">
                    <span>Items Subtotal ({validCart.length} drapes):</span>
                    <span className="font-semibold text-[#1A1A1A]">{formatPrice(cartSubtotal)}</span>
                  </div>

                  <div className="flex justify-between text-[#59524B]">
                    <span>Handloom Silk GST (5%):</span>
                    <span className="font-semibold text-[#1A1A1A]">₹{tax.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-[#59524B]">
                    <span>Air Express Shipping:</span>
                    <span className="font-semibold text-emerald-700">
                      {shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#F0EAE1] flex justify-between items-baseline">
                    <span className="font-bold text-sm text-[#242220]">Estimated Total:</span>
                    <span className="font-extrabold text-xl text-[#5C0A19]">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full h-12 rounded-full bg-[#5C0A19] hover:bg-[#4A0A14] text-white font-heading text-xs uppercase font-bold tracking-widest transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 text-[#DFBD4F]" />
                </button>

                <div className="text-center pt-1">
                  <Link
                    href="/collections"
                    className="text-xs text-[#59524B] hover:text-[#5C0A19] underline font-medium"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(order) => {
          setIsCheckoutOpen(false);
          setSuccessOrder(order);
          setIsSuccessOpen(true);
        }}
      />

      {/* Standalone Success Confirmation Dialog */}
      <OrderSuccessDialog
        isOpen={isSuccessOpen}
        order={successOrder}
        onClose={() => setIsSuccessOpen(false)}
        formatPrice={formatPrice}
      />
    </div>
  );
}
