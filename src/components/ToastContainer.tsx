'use client';
import React from 'react';
import { useStore } from '@/context/StoreContext';
import { ShoppingBag, Heart, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-auto bg-[#4A0A14] text-cream-50 border border-gold/40 rounded-xl shadow-2xl p-3.5 flex items-center gap-3 backdrop-blur-md"
          >
            {/* Thumbnail or Icon */}
            {toast.image ? (
              <img
                src={toast.image}
                alt=""
                className="w-12 h-14 object-cover rounded-lg border border-gold/30 shrink-0 bg-[#2A050B]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold shrink-0">
                {toast.type === 'cart' ? (
                  <ShoppingBag className="w-5 h-5 text-gold" />
                ) : (
                  <Heart className="w-5 h-5 fill-gold text-gold" />
                )}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="font-heading text-xs uppercase font-bold text-gold tracking-wider truncate">
                {toast.title}
              </p>
              <p className="font-body text-xs text-cream-100/90 line-clamp-1 mt-0.5">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-cream-200/60 hover:text-cream-50 p-1 transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
