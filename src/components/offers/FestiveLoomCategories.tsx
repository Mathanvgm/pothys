'use client';
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

import emeraldImg from '@/assets/images/new-arrivals/emerald-green-kanjivaram.webp';
import navyChecksImg from '@/assets/images/new-arrivals/deep-royal-navy-gold-checks.webp';
import mustardImg from '@/assets/images/new-arrivals/mustard-yellow-banarasi.webp';
import fuchsiaImg from '@/assets/images/new-arrivals/fuchsia-magenta-kanchipuram.webp';
import bottleGreenImg from '@/assets/images/new-arrivals/bottle-green-kanchipuram.webp';

interface OfferCategory {
  title: string;
  discount: string;
  image: import("next/image").StaticImageData | string;
  span?: string;
}

const FESTIVE_CATEGORIES: OfferCategory[] = [
  { title: 'Kanchipuram Bridal Silks',   discount: 'UP TO 20% OFF', image: emeraldImg,    span: 'col-span-1 row-span-2' },
  { title: 'Heritage Korvai Weaves',      discount: 'FLAT 15% OFF',  image: navyChecksImg, span: 'col-span-1' },
  { title: 'Banarasi Brocade Collection', discount: 'UP TO 18% OFF', image: mustardImg,    span: 'col-span-1' },
  { title: 'Festive Rani Pink Silks',     discount: 'FLAT 12% OFF',  image: fuchsiaImg,    span: 'col-span-1' },
  { title: 'Bottle Green Zari Weaves',    discount: 'UP TO 15% OFF', image: bottleGreenImg, span: 'col-span-1' },
];

export const FestiveLoomCategories: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-14 bg-[#FAF7F0] border-t border-[#E5E0D8]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-8">
          <p className="font-body text-[11px] uppercase tracking-[0.25em] text-[#C9A227] font-semibold mb-1">
            DISCOUNTS ACROSS THE LOOM
          </p>
          <h2 className="font-display italic text-2xl sm:text-3xl text-[#1A1A1A]">
            Festive Loom Categories
          </h2>
          <p className="font-body text-sm text-[#6B655C] mt-2 max-w-xl mx-auto">
            Each category offers an exclusive percentage off on authenticated pit-loom creations. Limited pieces per category.
          </p>
        </div>

        {/* Bento-ish grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
          {FESTIVE_CATEGORIES.map((cat, idx) => (
            <motion.a
              key={cat.title}
              href="#deal-of-day"
              initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className={`group relative overflow-hidden rounded-[16px] cursor-pointer ${
                idx === 0 ? 'row-span-2' : ''
              }`}
            >
              <div className={`relative overflow-hidden ${idx === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'} bg-[#F0E8D8]`}>
                <img
                  src={typeof cat.image === "string" ? cat.image : cat.image.src}
                  alt={cat.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transform group-hover:scale-106 transition-transform duration-700 ease-out"
                />
                {/* dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A0A10]/80 via-[#2A0A10]/20 to-transparent" />

                {/* SALE badge */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#B23A2E] text-white font-heading text-[9px] font-bold tracking-wider uppercase shadow-xs">
                  SALE
                </div>

                {/* Bottom text */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="font-heading text-[10px] font-bold tracking-[0.15em] text-gold uppercase mb-0.5">
                    {cat.discount}
                  </p>
                  <h3 className="font-display italic text-base sm:text-lg text-cream-50 leading-snug">
                    {cat.title}
                  </h3>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};
