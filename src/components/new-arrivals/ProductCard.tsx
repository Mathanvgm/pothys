'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { NewArrivalProduct } from '../../data/content';
import { Heart, ShoppingBag, Check, Plus, Minus, Eye, MessageCircle, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

export interface ProductCardProps {
  product: NewArrivalProduct;
  index: number;
  onQuickView?: (product: NewArrivalProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index, onQuickView }) => {
  const router = useRouter();
  const { toggleWishlist, isWishlisted, cart, addToCart, handleAddToCartWithAuth, updateQuantity, formatPrice, realtimeStock } = useStore();
  const shouldReduceMotion = useReducedMotion();
  const [heartPulsing, setHeartPulsing] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Live stock evaluation (Rule 1d)
  const liveInfo = realtimeStock[product.id] || (product as any).sku ? realtimeStock[(product as any).sku] : null;
  const currentStock = liveInfo ? liveInfo.newStock : (typeof (product as any).stock === 'number' ? (product as any).stock : 10);
  const isSoldOut = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock <= 3;

  const liked = isWishlisted(product.id);
  const cartItem = cart.find((item) => item?.product?.id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPulsing(true);
    setTimeout(() => setHeartPulsing(false), 400);
    toggleWishlist(product);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleAddToCartWithAuth(product, 1, router);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    updateQuantity(product.id, 1);
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    updateQuantity(product.id, -1);
  };

  const whatsappMessage = encodeURIComponent(
    `Namaste Snehalayaa Silks, I would like to inquire about "${product.title}" (${product.price}). Is this authentic silk saree ready to dispatch from your Chennai flagship?`
  );

  // Normalize and deduplicate badges
  const badgeText = product.badge;
  const tagText = product.tag && product.tag.toLowerCase() !== product.badge.toLowerCase() ? product.tag : null;

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={shouldReduceMotion ? {} : { y: -6, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.5,
        delay: shouldReduceMotion ? 0 : (index % 4) * 0.05,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      }}
      className="group relative flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-[#E5DDD0] hover:border-[#C9A227] shadow-xs hover:shadow-[0_20px_45px_rgba(74,10,20,0.08)] transition-all duration-300"
    >
      {/* ========================================================
          1. CLEAN RECTANGULAR IMAGE AREA WITH HOVER OVERLAY
          ======================================================== */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F3EB] select-none border-b border-[#EFE8DC]">
        {/* Full Image Clickable Link */}
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0 z-0 block cursor-pointer"
          aria-label={`View ${product.title}`}
        >
          {/* Saree High-Resolution Photograph */}
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />

          {/* Ambient Vignette Gradient on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Link>

        {/* Top-Left Floating Hallmark Pill */}
        <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5 pointer-events-none">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-sans font-medium tracking-normal shadow-xs backdrop-blur-md ${
              badgeText === 'MASTERPIECE'
                ? 'bg-[#1F3D2B]/95 text-[#FAF5EC] border border-emerald-400/40'
                : badgeText === 'HERITAGE HEIRLOOMS'
                ? 'bg-[#681A28]/95 text-[#F2E8CE] border border-[#B89746]/40'
                : 'bg-[#681A28] text-[#FAF5EC] border border-[#B89746]/30'
            }`}
          >
            {badgeText === 'MASTERPIECE'
              ? 'Masterpiece'
              : badgeText === 'HERITAGE HEIRLOOMS'
              ? 'Heritage Heirloom'
              : badgeText === 'NEW ARRIVAL'
              ? 'New Arrival'
              : badgeText}
          </span>
          {tagText && (
            <span className="px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-sans font-medium text-[#681A28] border border-[#EDE4D6] shadow-xs">
              {tagText}
            </span>
          )}
        </div>

        {/* Top-Right Floating Wishlist Jewel Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={liked ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 backdrop-blur-md border border-white/80 hover:bg-white text-[#242220] flex items-center justify-center shadow-sm transition-all duration-200 z-10 cursor-pointer active:scale-90 ${
            heartPulsing ? 'scale-120' : 'hover:scale-105'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-all duration-200 ${
              liked
                ? 'fill-[#681A28] text-[#681A28] drop-shadow-xs'
                : 'text-[#59524B] hover:text-[#681A28]'
            }`}
          />
        </button>

        {/* Floating Quick Action Bar on Hover */}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center gap-2 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onQuickView(product);
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-white/95 hover:bg-white text-[#242220] font-sans text-[12px] font-semibold shadow-md hover:shadow-lg backdrop-blur-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#681A28]" />
              <span>Quick view</span>
            </button>
          )}

          <a
            href={`https://wa.me/918925932202?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Inquire on WhatsApp"
            className="w-9 h-9 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-black flex items-center justify-center shadow-md transition-transform hover:scale-105 shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* ========================================================
          2. STRUCTURED CARD BODY WITH COHESIVE PADDING
          ======================================================== */}
      <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow gap-3 bg-white">
        <div>
          {/* Eyebrow & Silk Mark Guarantee */}
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[11px] sm:text-[12px] font-medium text-[#B89746] line-clamp-1">
              {product.eyebrow}
            </span>
            <span className="text-[10px] sm:text-[11px] font-sans font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80 shrink-0 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
              <span>Silk Mark</span>
            </span>
          </div>

          {/* Saree Title */}
          <Link href={`/product/${product.id}`} className="block group/title mt-1.5">
            <h3 className="font-heading font-medium text-[15px] sm:text-[16px] text-[#242220] group-hover/title:text-[#681A28] transition-colors leading-snug line-clamp-2 min-h-[44px]">
              {product.title}
            </h3>
          </Link>
        </div>

        {/* Pricing Block */}
        <div>
          <div className="pt-2 border-t border-[#EDE4D6] flex items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              {/* Product Price: Source Sans 3, 16-18px, weight 600 */}
              <div className="font-sans font-semibold text-[17px] sm:text-[18px] text-[#242220] tracking-tight">
                {formatPrice(product.price)}
              </div>
              {product.originalPrice && (
                <div className="text-xs font-sans line-through text-[#8C8479]">
                  {formatPrice(product.originalPrice)}
                </div>
              )}
              {product.discount && (
                <span className="text-[10px] font-sans font-semibold text-[#681A28] bg-[#681A28]/10 px-1.5 py-0.5 rounded">
                  {product.discount}
                </span>
              )}
            </div>

            <span className="text-[11px] font-sans font-medium text-right shrink-0">
              {isSoldOut ? (
                <span className="text-[#C62828] font-bold">Sold Out</span>
              ) : isLowStock ? (
                <span className="text-[#B76E00] font-bold">Only {currentStock} left</span>
              ) : (
                <span className="text-[#59524B]">Ready to ship</span>
              )}
            </span>
          </div>

          {/* ========================================================
              3. ACTION BUTTON / CART QUANTITY STEPPER
              ======================================================== */}
          <div className="mt-3 flex items-center gap-2">
            {isSoldOut ? (
              <button
                type="button"
                disabled
                className="flex-1 py-2.5 px-4 rounded-xl font-sans text-[13px] sm:text-[14px] font-semibold bg-[#EFE8DC] text-[#8C8479] cursor-not-allowed text-center select-none"
              >
                Sold Out
              </button>
            ) : quantityInCart > 0 && !justAdded ? (
              <div className="flex-1 flex items-center justify-between bg-[#F5EFE6] border border-[#681A28]/20 rounded-xl px-2 py-1 shadow-2xs">
                <button
                  type="button"
                  onClick={handleDecrease}
                  aria-label={`Decrease quantity of ${product.title}`}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-[#681A28] hover:bg-[#681A28] hover:text-white transition-colors duration-150 cursor-pointer shadow-2xs font-semibold"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5 text-xs font-sans font-semibold text-[#681A28]">
                  <span className="text-[11px] text-[#B89746] font-normal">In bag:</span>
                  <span className="text-sm font-semibold">{quantityInCart}</span>
                </div>
                <button
                  type="button"
                  onClick={handleIncrease}
                  aria-label={`Increase quantity of ${product.title}`}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#681A28] text-white hover:bg-[#541420] transition-colors duration-150 cursor-pointer shadow-2xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                aria-label={`Add ${product.title} to bag`}
                className={`flex-1 py-2.5 px-4 rounded-xl font-sans text-[13px] sm:text-[14px] font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] ${
                  justAdded
                    ? 'bg-[#1F3D2B] text-white'
                    : 'bg-[#681A28] hover:bg-[#541420] text-[#FAF5EC] hover:shadow-md'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Added to bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5 text-[#CDB167]" />
                    <span>Add to bag</span>
                  </>
                )}
              </button>
            )}

            {/* Direct WhatsApp Concierge Button */}
            <a
              href={`https://wa.me/918925932202?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Chat with master draper on WhatsApp"
              className="w-9 h-9 rounded-xl border border-[#EDE4D6] hover:border-[#25D366] bg-[#FAF8F5] hover:bg-[#25D366]/10 text-[#25D366] flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
