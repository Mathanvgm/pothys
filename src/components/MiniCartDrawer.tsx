'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckoutModal } from './CheckoutModal';
import { OrderSuccessDialog, OrderSuccessDetails } from './OrderSuccessDialog';

export const MiniCartDrawer: React.FC = () => {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderSuccessDetails | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const {
    cart,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeFromCart,
    cartCount,
    cartSubtotal,
    formatPrice,
  } = useStore();

  return (
    <>
      <AnimatePresence>
        {isCartDrawerOpen && (
          <div key="mini-cart-drawer" className="fixed inset-0 z-[99999] overflow-hidden select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={closeCartDrawer}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 460 }}
              className="w-screen max-w-md bg-[#FAF7F0] shadow-2xl flex flex-col border-l border-gold/30 text-charcoal font-sans"
            >
              {/* Header */}
              <div className="p-5 bg-gradient-to-r from-[#5C0F1C] to-[#4A0A14] text-cream-50 flex items-center justify-between border-b border-gold/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center text-gold">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl text-cream-50 font-normal leading-tight">
                      Shopping bag
                    </h2>
                    <p className="font-sans text-[11px] text-[#DFBD4F] font-medium">
                      {cartCount} {cartCount === 1 ? 'handloom saree' : 'handloom sarees'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeCartDrawer}
                  aria-label="Close cart drawer"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-cream-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.filter((item) => !!item?.product?.id).length > 0 ? (
                  cart
                    .filter((item) => !!item?.product?.id)
                    .map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 p-3.5 rounded-2xl bg-white border border-[#E7DDCA]/80 shadow-2xs transition-shadow hover:shadow-sm"
                    >
                      {/* Product Thumbnail */}
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-20 h-24 object-cover object-center rounded-xl bg-[#F5EFE3] shrink-0 border border-[#E5E0D8]"
                      />

                      {/* Details & Controls */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-heading text-[15px] font-medium text-[#242220] line-clamp-1 leading-snug">
                              {product.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`Remove ${product.title}`}
                              className="text-gray-400 hover:text-[#9E1B2C] p-0.5 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-sans text-[11px] text-[#B89746] mt-0.5">
                            {product.tag}
                          </p>
                        </div>

                        {/* Price & Quantity Adjuster */}
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F0EAE1]">
                          <div className="font-sans font-semibold text-base text-[#242220]">
                            {formatPrice(product.price)}
                          </div>

                          <div className="flex items-center border border-[#D5CEC4] rounded-full bg-[#FAF7F0] overflow-hidden">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-gold/20 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-sans text-xs font-semibold text-[#1A1A1A]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-gold/20 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  /* Empty State */
                  <div className="py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border border-gold/40 flex items-center justify-center text-gold mx-auto mb-4 shadow-2xs">
                      <ShoppingBag className="w-7 h-7 text-[#8A6A1F]" />
                    </div>
                    <h3 className="font-display italic text-2xl text-[#1A1A1A] mb-1.5">
                      Your bag is empty
                    </h3>
                    <p className="font-body text-xs text-[#6B655C] max-w-xs mx-auto mb-6">
                      Explore our handloom heritage collections and find your timeless saree drape.
                    </p>
                    <a
                      href="/collections"
                      onClick={closeCartDrawer}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4A0A14] text-cream-50 font-heading text-xs uppercase font-bold tracking-wider hover:bg-[#5C0F1C] transition-colors"
                    >
                      <span>Explore Collections</span>
                      <ArrowRight className="w-3.5 h-3.5 text-gold" />
                    </a>
                  </div>
                )}
              </div>

              {/* Footer Checkout Summary */}
              {cart.length > 0 && (
                <div className="p-5 border-t border-[#E5E0D8] bg-white space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-sans text-[13px] text-[#59524B]">
                      Estimated subtotal
                    </span>
                    <span className="font-sans font-semibold text-xl text-[#242220]">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>

                  <p className="font-sans text-[12px] text-[#59524B] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B89746] shrink-0" />
                    <span>Complimentary insured shipping &amp; fall-pico finishing</span>
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/account?tab=orders"
                      onClick={closeCartDrawer}
                      className="py-3 px-4 rounded-full border border-[#D5CEC4] text-[#242220] hover:border-[#681A28] font-sans text-[13px] font-semibold text-center transition-colors block"
                    >
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCheckoutOpen(true);
                      }}
                      className="py-3 px-4 rounded-full bg-[#681A28] hover:bg-[#541420] text-white font-sans text-[13px] font-semibold text-center transition-colors cursor-pointer shadow-sm hover:shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Proceed to checkout</span>
                      <ArrowRight className="w-3.5 h-3.5 text-gold" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
        )}
      </AnimatePresence>

      {/* Embedded Checkout Experience */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          closeCartDrawer();
        }}
        onOrderSuccess={(order) => {
          setIsCheckoutOpen(false);
          closeCartDrawer();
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
    </>
  );
};
