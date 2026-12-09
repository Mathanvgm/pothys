'use client';
import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, Heart } from 'lucide-react';
import periwinkleImg from '@/assets/images/new-arrivals/soft-periwinkle-blue-silver.webp';

export const FeaturedDealBanner: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <section id="featured-deal" className="py-12 bg-[#FAF7F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section eyebrow */}
        <div className="text-center mb-6">
          <p className="font-body text-[11px] uppercase tracking-[0.25em] text-[#C9A227] font-semibold mb-1">
            THIS WEEK ONLY
          </p>
          <h2 className="font-display italic text-2xl sm:text-3xl text-[#1A1A1A]">
            Featured Deal
          </h2>
        </div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row rounded-[20px] overflow-hidden border border-[#E7DDCA]/80 shadow-lg bg-white"
        >
          {/* Image */}
          <div className="relative md:w-2/5 aspect-[4/3] md:aspect-auto overflow-hidden bg-[#F5EFE3]">
            <img
              src={periwinkleImg.src}
              alt="Kanchipuram Bridal Silk — 20% Off"
              className="w-full h-full object-cover object-center"
            />
            {/* Discount badge */}
            <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#4A0A14] text-cream-100 font-heading text-[11px] font-bold tracking-wider uppercase shadow-md">
              20% OFF
            </div>
            <button
              type="button"
              onClick={() => setWishlisted(!wishlisted)}
              aria-label="Wishlist"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 border border-white/60 flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${wishlisted ? 'fill-[#6B1220] text-[#6B1220]' : 'text-charcoal'}`}
              />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-7 sm:p-10 flex flex-col justify-center">
            <p className="font-body text-[11px] uppercase tracking-[0.2em] text-[#8A6A1F] font-semibold mb-2">
              BRIDAL SILK • LIMITED STOCK
            </p>
            <h3 className="font-display italic text-2xl sm:text-3xl md:text-4xl text-[#2A2622] leading-snug mb-3">
              Flat 20% Off on Kanchipuram
              <br className="hidden sm:block" /> Bridal Silks
            </h3>
            <p className="font-body text-sm text-[#6B655C] leading-relaxed max-w-md mb-5">
              An exclusive once-a-season discount of up to 20% on Kanchipuram
              bridal sarees — pure mulberry silk, beaten gold zari, and korvai borders
              from 3rd-generation master weavers. This offer ends Sunday midnight.
            </p>

            {/* Price row */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-display font-semibold text-3xl text-[#2A2622] tracking-tight">
                ₹54,400
              </span>
              <span className="font-body text-base text-[#9A9189] line-through">
                ₹68,000
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#4A0A14]/10 text-[#4A0A14] font-heading text-[10px] font-bold tracking-wider uppercase">
                SAVE ₹13,600
              </span>
            </div>

            {/* Urgency strip */}
            <div className="flex items-center gap-2 text-[#B23A2E] font-body text-xs mb-6">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Only 4 pieces left at this price — sale ends in 3 days</span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <a
                href="#deal-of-day"
                className="px-7 py-3 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-md hover:scale-105 active:scale-95 transition-all duration-300"
              >
                SHOP THIS DEAL
              </a>
              <a
                href="#coupon"
                className="px-7 py-3 border border-[#4A0A14] text-[#4A0A14] hover:bg-[#4A0A14]/5 font-heading text-xs font-bold tracking-[0.2em] uppercase rounded-full transition-all duration-300"
              >
                GET COUPON
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
