'use client';
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, ShieldCheck, Award, Heart } from 'lucide-react';

export const BridalHero: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full py-16 sm:py-20 md:py-24 bg-gradient-to-b from-[#5C0F1C] via-[#4A0A14] to-[#3D0A12] text-cream-100 overflow-hidden select-none border-b border-gold/30">
      {/* Ghosted background text */}
      <div className="absolute top-6 -left-6 sm:left-12 font-serif italic text-4xl sm:text-6xl md:text-7xl text-white/5 pointer-events-none whitespace-nowrap tracking-wide select-none">
        Handwoven Heirloom Bridal
      </div>
      <div className="absolute bottom-6 -right-6 sm:right-12 font-serif italic text-4xl sm:text-6xl md:text-7xl text-white/5 pointer-events-none whitespace-nowrap tracking-wide select-none">
        Pure Kanchipuram Silk
      </div>

      {/* Gold stipple texture overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#C9A227_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* Pill Badge */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-gold/40 text-[10px] sm:text-[11px] font-heading font-semibold text-gold tracking-[0.2em] uppercase mb-5 shadow-xs"
        >
          <Sparkles className="w-3 h-3 text-gold" />
          <span>HANDWOVEN FOR YOUR FOREVER</span>
        </motion.div>

        {/* Large Italic Heading */}
        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="font-display italic text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-cream-50 font-normal tracking-tight leading-none"
        >
          Bridal Collection
        </motion.h1>

        {/* Decorative Flourish Divider */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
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
          transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
          className="font-serif italic text-sm sm:text-base md:text-lg text-cream-200/90 font-light max-w-2xl mx-auto leading-relaxed"
        >
          Heirloom Kanchipuram and Banarasi weaves for the bride and her trousseau — crafted
          with devotion by master weavers, thread by blessed thread.
        </motion.p>

        {/* CTA Chips */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: 'easeOut' }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          {[
            { label: 'BRIDAL APPOINTMENT', href: '#appointment' },
            { label: 'VIRTUAL DRAPE DEMO', href: '#drape-demo' },
            { label: 'FREE BRIDAL GIFTING', href: '#gifting' },
          ].map((chip) => (
            <a
              key={chip.label}
              href={chip.href}
              className="px-4 py-1.5 rounded-full border border-gold/50 bg-white/10 hover:bg-white/20 text-gold text-[10px] font-heading font-semibold tracking-[0.15em] uppercase transition-all duration-200"
            >
              {chip.label}
            </a>
          ))}
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: 'easeOut' }}
          className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-cream-100 font-body"
        >
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-gold stroke-[2]" />
            <span>100% Pure Mulberry Silk</span>
          </span>
          <span className="text-gold/50 hidden sm:inline">•</span>
          <span className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-gold stroke-[2]" />
            <span>Certified Tested Zari</span>
          </span>
          <span className="text-gold/50 hidden sm:inline">•</span>
          <span className="flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-gold stroke-[2]" />
            <span>Private Bridal Styling Consultation</span>
          </span>
        </motion.div>
      </div>
    </section>
  );
};
