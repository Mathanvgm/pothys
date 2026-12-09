'use client';
import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Tag } from 'lucide-react';

// Sale ends in fixed future date for demo
const SALE_END = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000 + 28 * 60 * 1000 + 43 * 1000);

function useCountdown(target: Date) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now());
    return {
      d: String(Math.floor(diff / 86400000)).padStart(2, '0'),
      h: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
      m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
      s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  });
  return time;
}

export const OffersHero: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const { d, h, m, s } = useCountdown(SALE_END);

  const units = [
    { value: d, label: 'DAYS' },
    { value: h, label: 'HRS' },
    { value: m, label: 'MINS' },
    { value: s, label: 'SECS' },
  ];

  return (
    <section className="relative w-full py-14 sm:py-18 md:py-22 bg-gradient-to-b from-[#5C0F1C] via-[#4A0A14] to-[#3D0A12] text-cream-100 overflow-hidden select-none border-b border-gold/30">
      {/* Ghosted bg text */}
      <div className="absolute top-4 -left-4 sm:left-10 font-serif italic text-5xl sm:text-7xl text-white/4 pointer-events-none whitespace-nowrap">
        Heritage Sale
      </div>
      <div className="absolute bottom-4 -right-4 sm:right-10 font-serif italic text-5xl sm:text-7xl text-white/4 pointer-events-none whitespace-nowrap">
        Limited Looms
      </div>
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#C9A227_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* Breadcrumb */}
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="font-body text-[10px] uppercase tracking-[0.2em] text-gold/70 mb-3"
        >
          Up to 30% Off on Seasonal Handlooms
        </motion.p>

        {/* Pill */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/10 border border-gold/40 text-[10px] sm:text-[11px] font-heading font-semibold text-gold tracking-[0.2em] uppercase mb-5"
        >
          <Sparkles className="w-3 h-3" />
          <span>SEASONAL FESTIVE LOOM SALE</span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display italic text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-cream-50 font-normal tracking-tight leading-none"
        >
          Exclusive Offers
        </motion.h1>

        {/* Flourish */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center justify-center gap-3 my-4 sm:my-5 text-gold/80"
        >
          <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-r from-transparent to-gold/60" />
          <div className="w-2.5 h-2.5 rounded-full border border-gold/80 flex items-center justify-center p-0.5">
            <div className="w-1 h-1 rounded-full bg-gold" />
          </div>
          <div className="w-12 sm:w-16 h-[1px] bg-gradient-to-l from-transparent to-gold/60" />
        </motion.div>

        {/* Subtext */}
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="font-serif italic text-sm sm:text-base md:text-lg text-cream-200/90 font-light max-w-2xl mx-auto leading-relaxed"
        >
          Rare discounts on authenticated pit-loom Kanchipuram silks — handwoven for bridal,
          festival, and everyday elegance. Once gone, gone forever.
        </motion.p>

        {/* Countdown */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-7 flex items-center justify-center gap-3 sm:gap-5"
        >
          {units.map(({ value, label }) => (
            <div key={label} className="flex flex-col items-center">
              <div className="w-14 sm:w-16 h-14 sm:h-16 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center">
                <span className="font-display text-2xl sm:text-3xl font-semibold text-cream-50 tabular-nums leading-none">
                  {value}
                </span>
              </div>
              <span className="mt-1.5 font-heading text-[9px] tracking-[0.18em] text-gold/80 uppercase">
                {label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#featured-deal"
            className="inline-flex items-center gap-2 px-7 py-3 bg-gold hover:bg-gold-light text-[#3D0A12] font-heading text-xs font-bold tracking-[0.18em] uppercase rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <Tag className="w-3.5 h-3.5" />
            SHOP OFFERS NOW
          </a>
          <a
            href="#coupon"
            className="inline-flex items-center gap-2 px-7 py-3 bg-transparent border border-gold/60 hover:bg-white/10 text-gold font-heading text-xs font-bold tracking-[0.18em] uppercase rounded-full transition-all duration-300"
          >
            CLAIM COUPON
          </a>
        </motion.div>
      </div>
    </section>
  );
};
