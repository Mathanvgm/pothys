'use client';
import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';

export const CouponBanner: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('SILK20').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="coupon" className="py-14 bg-[#FAF7F0] border-t border-[#E5E0D8]/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="relative flex flex-col sm:flex-row items-center justify-between gap-6 rounded-[20px] bg-gradient-to-br from-[#4A0A14] via-[#5C0F1C] to-[#3D0A12] px-8 sm:px-12 py-10 overflow-hidden border border-gold/25"
        >
          {/* Background texture */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#C9A227_1px,transparent_1px)] [background-size:18px_18px]" />

          {/* Left notch */}
          <div className="absolute -left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF7F0] hidden sm:block" />
          {/* Right notch */}
          <div className="absolute -right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF7F0] hidden sm:block" />
          {/* Dashed divider */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 hidden sm:block pointer-events-none">
            <div className="w-full border-t border-dashed border-gold/20" />
          </div>

          {/* Left content */}
          <div className="relative z-10 text-center sm:text-left">
            <p className="font-body text-[10px] uppercase tracking-[0.25em] text-gold/70 mb-2">
              EXCLUSIVE COUPON CODE
            </p>
            <h3 className="font-display italic text-3xl sm:text-4xl text-cream-50 mb-1">
              Collect Flat 20% Off
            </h3>
            <p className="font-body text-sm text-cream-200/75 max-w-xs leading-relaxed">
              Apply at checkout on all bridal and Kanchipuram silk sarees. Valid until Sunday midnight.
            </p>
          </div>

          {/* Right: coupon code + copy */}
          <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
            <div className="px-7 py-4 bg-white/10 border-2 border-dashed border-gold/60 rounded-xl text-center">
              <p className="font-heading font-bold text-2xl sm:text-3xl text-gold tracking-[0.25em] select-all">
                SILK20
              </p>
              <p className="font-body text-[10px] text-cream-200/60 mt-1 uppercase tracking-wider">
                Use at checkout
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-gold hover:bg-gold-light text-[#3D0A12] font-heading text-xs font-bold tracking-[0.15em] uppercase rounded-full shadow-md hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  COPIED!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  COPY CODE
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
