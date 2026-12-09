'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import type { NewArrivalProduct } from '@/data/content';
import { X, ShoppingBag, Heart, Check, ShieldCheck, Sparkles, ChevronRight, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AIProductCard } from '@/components/ai/AIProductCard';
import { completeTheLook, recordView } from '@/lib/ai/recommend';

interface ProductQuickshopProps {
  product: NewArrivalProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductQuickshop: React.FC<ProductQuickshopProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const { addToCart, handleAddToCartWithAuth, isWishlisted, toggleWishlist, formatPrice, cart, updateQuantity } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  // Remember what the visitor looks at so the AI recommendations can personalise the homepage.
  const productId = product?.id;
  useEffect(() => {
    if (isOpen && productId) recordView(productId);
  }, [isOpen, productId]);

  if (!product) return null;

  const lookItems = completeTheLook(product.id, 3);

  const inWishlist = isWishlisted(product.id);
  const cartItem = cart.find((item) => item?.product?.id === product.id);
  const qty = cartItem ? cartItem.quantity : 0;

  const handleAdd = () => {
    handleAddToCartWithAuth(product, 1, router);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      onClose();
    }, 600);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Quickshop Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] }}
            className="relative z-10 w-full max-w-2xl bg-[#FAF7F0] rounded-3xl border border-[#E7DDCA] shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 max-h-[90vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-charcoal flex items-center justify-center shadow-xs cursor-pointer transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Image Section */}
            <div className="sm:col-span-5 relative aspect-[4/5] sm:aspect-auto bg-[#F5EFE3] overflow-hidden">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                <span className="px-2.5 py-0.5 rounded-full bg-[#4A0A14] text-gold text-[9px] font-heading font-bold uppercase tracking-wider">
                  {product.badge}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/90 text-[#3D0A12] text-[8px] font-heading font-semibold uppercase tracking-wider">
                  {product.tag}
                </span>
              </div>
            </div>

            {/* Right Details Section */}
            <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="font-sans text-[11px] font-medium text-[#B89746]">
                  {product.eyebrow}
                </p>
                <h3 className="font-heading font-normal text-2xl text-[#242220] mt-1 leading-snug">
                  {product.title}
                </h3>

                {/* Price Section */}
                <div className="mt-3 pb-3 border-b border-[#E5E0D8] flex items-baseline gap-3">
                  <span className="font-sans font-semibold text-2xl text-[#681A28]">
                    {formatPrice(product.price)}
                  </span>
                </div>

                {/* Craft Assurance Badges */}
                <div className="py-3 space-y-2 text-[13px] font-sans text-[#59524B]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B89746] shrink-0" />
                    <span>Tested 24K pure gold zari & Silk Mark certified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#B89746] shrink-0" />
                    <span>Includes matching unstitched pure silk blouse piece</span>
                  </div>
                </div>
              </div>

              {/* AI: Complete the Look */}
              {lookItems.length > 0 && (
                <div className="pb-4">
                  <p className="mb-2 flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A6A1F]">
                    <Sparkles className="w-3 h-3" /> Complete the look
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {lookItems.map((l) => (
                      <AIProductCard key={l.product.id} item={l} compact />
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#E5E0D8] space-y-3">
                {qty > 0 && !justAdded ? (
                  <div className="flex items-center justify-between bg-white border border-[#681A28]/30 rounded-xl p-2 shadow-2xs">
                    <button
                      onClick={() => updateQuantity(product.id, -1)}
                      className="w-8 h-8 rounded-lg bg-[#FAF7F0] text-[#681A28] flex items-center justify-center hover:bg-[#681A28] hover:text-white transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-sans font-semibold text-xs text-[#681A28]">
                      In bag: <span className="font-bold">{qty}</span>
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="w-8 h-8 rounded-lg bg-[#681A28] text-white flex items-center justify-center hover:bg-[#541420] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleAdd}
                    className={`w-full py-3 px-4 rounded-xl font-sans text-[13px] font-semibold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] ${
                      justAdded
                        ? 'bg-[#1F3D2B] text-white'
                        : 'bg-[#681A28] hover:bg-[#541420] text-white hover:shadow-md'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to bag</span>
                      </>
                    )}
                  </button>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="flex-1 py-2 px-3 rounded-lg border border-[#D5CEC4] bg-white text-[13px] font-sans font-semibold text-[#242220] hover:border-[#681A28] hover:text-[#681A28] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        inWishlist ? 'fill-[#681A28] text-[#681A28]' : ''
                      }`}
                    />
                    <span>{inWishlist ? 'Saved in wishlist' : 'Save to wishlist'}</span>
                  </button>

                  <Link
                    href={`/product/${product.id}`}
                    onClick={onClose}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#F3EDE0] text-[13px] font-sans font-semibold text-[#681A28] hover:bg-[#E9DFCB] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>View full details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
