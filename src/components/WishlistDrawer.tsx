'use client';
import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { getAllProducts } from '@/data/catalog';
import { X, Trash2, Heart, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const WishlistDrawer: React.FC = () => {
  const router = useRouter();
  const {
    wishlist,
    isWishlistDrawerOpen,
    closeWishlistDrawer,
    toggleWishlist,
    addToCart,
    handleAddToCartWithAuth,
    openCartDrawer,
    formatPrice,
    allAvailableProducts,
  } = useStore();

  const wishlistedItems = useMemo(() => {
    return wishlist
      .map((id) => allAvailableProducts.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => p !== undefined);
  }, [wishlist, allAvailableProducts]);

  if (!isWishlistDrawerOpen) return null;

  return (
        <div key="wishlist-drawer" className="fixed inset-0 z-[99999] overflow-hidden select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={closeWishlistDrawer}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 460 }}
              className="w-screen max-w-md bg-[#FAF7F0] shadow-2xl flex flex-col border-l border-[#C9A227]/30 text-charcoal font-sans"
            >
              {/* Header */}
              <div className="p-5 bg-gradient-to-r from-[#5C0F1C] to-[#4A0A14] text-cream-50 flex items-center justify-between border-b border-[#C9A227]/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/40 flex items-center justify-center text-[#E5C769]">
                    <Heart className="w-4 h-4 fill-[#E5C769]" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg sm:text-xl text-cream-50 font-normal leading-tight">
                      Saved wishlist
                    </h2>
                    <p className="font-sans text-[11px] text-[#DFBD4F] font-medium">
                      {wishlistedItems.length} {wishlistedItems.length === 1 ? 'curated saree' : 'curated sarees'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeWishlistDrawer}
                  className="p-1.5 rounded-full hover:bg-white/10 text-cream-100 transition-colors cursor-pointer"
                  aria-label="Close wishlist drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {wishlistedItems.length > 0 ? (
                  wishlistedItems.map((product) => {
                    const imgSrc = typeof product.image === 'object' ? (product.image as any).src : product.image;
                    return (
                      <div
                        key={product.id}
                        className="flex gap-3 p-3.5 rounded-2xl bg-white border border-[#E5E0D8] shadow-2xs hover:shadow-xs transition-shadow relative group"
                      >
                        {/* Thumbnail */}
                        <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-100 relative shrink-0 border border-gray-100">
                          <img
                            src={imgSrc}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <span className="font-sans text-[11px] font-medium text-[#681A28] truncate">
                                {product.badge || product.eyebrow || 'Pure Handloom'}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleWishlist(product)}
                                className="text-gray-400 hover:text-[#8E251A] p-0.5 transition-colors cursor-pointer"
                                title="Remove from wishlist"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <h3 className="font-heading font-medium text-[14px] text-[#242220] line-clamp-2 mt-0.5 leading-snug">
                              {product.title}
                            </h3>
                          </div>

                          <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#F2ECE1] mt-2">
                            <span className="font-sans text-sm font-semibold text-[#242220]">
                              {formatPrice(product.price)}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                toggleWishlist(product);
                                closeWishlistDrawer();
                                handleAddToCartWithAuth(product, 1, router);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#681A28] hover:bg-[#541420] text-white text-xs font-sans font-semibold transition-all duration-200 shadow-2xs cursor-pointer"
                            >
                              <ShoppingBag className="w-3 h-3 text-[#DFBD4F]" />
                              <span>Move to bag</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-16 px-4 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-cream-200/80 border border-[#D5CEC4] flex items-center justify-center text-[#681A28] mb-4 shadow-inner">
                      <Heart className="w-7 h-7 stroke-[1.5]" />
                    </div>
                    <h3 className="font-heading text-xl font-normal text-[#242220]">
                      Your wishlist is empty
                    </h3>
                    <p className="font-sans text-[13px] text-[#59524B] max-w-xs mt-1.5 mb-6 leading-relaxed">
                      Tap the heart icon on any handwoven Kanchipuram, Banarasi, or bridal saree to save it here for later.
                    </p>
                    <a
                      href="/collections"
                      onClick={closeWishlistDrawer}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#681A28] text-white font-sans text-[13px] font-semibold hover:bg-[#541420] transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#DFBD4F]" />
                      <span>Explore silk collections</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#DFBD4F]" />
                    </a>
                  </div>
                )}
              </div>

              {/* Footer */}
              {wishlistedItems.length > 0 && (
                <div className="p-4 sm:p-5 border-t border-[#E5E0D8] bg-white space-y-3">
                  <a
                    href="/collections"
                    onClick={closeWishlistDrawer}
                    className="w-full py-2.5 px-4 rounded-full border border-[#D5CEC4] text-[#242220] hover:border-[#681A28] hover:text-[#681A28] font-sans text-[13px] font-semibold text-center transition-colors block cursor-pointer"
                  >
                    Continue browsing sarees
                  </a>
                </div>
              )}
            </motion.div>
          </div>
        </div>
  );
};
