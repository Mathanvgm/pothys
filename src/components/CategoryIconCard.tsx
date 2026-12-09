'use client';
import React from 'react';
import { motion } from 'framer-motion';
import type { CategoryItem } from '@/data/content';

// Import local images directly for reliable Vite bundling
import newArrivals from '@/assets/images/categories/new-arrivals.jpg';
import bridalCollection from '@/assets/images/categories/bridal-collection.jpg';
import kanchipuramSilks from '@/assets/images/categories/kanchipuram-silks.jpg';
import softSilkSarees from '@/assets/images/categories/soft-silk-sarees.jpg';
import cottonSarees from '@/assets/images/categories/cotton-sarees.jpg';
import banarasiBrocade from '@/assets/images/categories/banarasi-brocade.jpg';
import pochampallyIkat from '@/assets/images/categories/pochampally-ikat.jpg';
import festiveOffers from '@/assets/images/categories/festive-offers.jpg';
import tussarSilk from '@/assets/images/categories/tussar-silk.jpg';
import vasiMadiSilk from '@/assets/images/categories/vasi-madi-silk.jpg';

const categoryImageMap: Record<string, import("next/image").StaticImageData | string> = {
  'new-arrivals': newArrivals,
  'bridal-collection': bridalCollection,
  'kanchipuram-silks': kanchipuramSilks,
  'soft-silk-sarees': softSilkSarees,
  'cotton-sarees': cottonSarees,
  'banarasi-brocade': banarasiBrocade,
  'pochampally-ikat': pochampallyIkat,
  'festive-offers': festiveOffers,
  'tussar-silk': tussarSilk,
  'vasi-madi-silk': vasiMadiSilk,
};

const routeMap: Record<string, string> = {
  'new-arrivals': '/collections/new-arrivals',
  'bridal-collection': '/collections/bridal-wedding',
  'kanchipuram-silks': '/collections/kanchipuram-silks',
  'soft-silk-sarees': '/collections/soft-silk-sarees',
  'cotton-sarees': '/collections/cotton-sarees',
  'banarasi-brocade': '/collections/banarasi-brocade',
  'pochampally-ikat': '/collections/pochampally-ikat',
  'festive-offers': '/collections/festive-offers',
  'tussar-silk': '/collections/tussar-silk',
  'vasi-madi-silk': '/collections/vasi-madi-silk',
};

interface CategoryIconCardProps {
  category: CategoryItem;
  index?: number;
}

export const CategoryIconCard: React.FC<CategoryIconCardProps> = ({ category, index = 0 }) => {
  const imgSrc = categoryImageMap[category.slug] || category.image;
  const targetRoute = routeMap[category.slug] || `/collections/${category.slug}`;

  return (
    <motion.a
      href={targetRoute}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1] as [number,number,number,number],
      }}
      whileHover={{ y: -3 }}
      className="flex flex-col items-center flex-shrink-0 group cursor-pointer focus:outline-none select-none"
    >
      {/* Circle Icon Container with fixed width/height and glowing gold ring */}
      <div className="relative p-1 rounded-full ring-2 ring-[#C9A227]/70 ring-offset-2 ring-offset-[#FAF7F0] group-hover:ring-[#C9A227] group-hover:ring-3 shadow-[0_8px_20px_rgba(74,10,20,0.08)] group-hover:shadow-[0_12px_28px_rgba(201,162,39,0.3)] transition-all duration-300">
        <div className="w-[100px] h-[100px] sm:w-[125px] sm:h-[125px] md:w-[136px] md:h-[136px] rounded-full overflow-hidden relative bg-[#F5EFE3] flex-shrink-0">
          {/* Real Photography with smooth zoom */}
          <img
            src={typeof imgSrc === "string" ? imgSrc : imgSrc.src}
            alt={category.label}
            className="w-full h-full object-cover object-center rounded-full transform group-hover:scale-108 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            loading="lazy"
          />

          {/* Subtle Color Tint Overlay */}
          <div
            className="absolute inset-0 rounded-full transition-opacity duration-300 group-hover:opacity-10 opacity-20 mix-blend-multiply pointer-events-none"
            style={{ backgroundColor: category.accentColor }}
          />

          {/* Specular gold rim sheen */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/20 via-transparent to-white/30 pointer-events-none" />
        </div>
      </div>

      {/* Category Label (fixed width & height so layout never jumps) */}
      <div className="mt-3.5 h-10 flex items-center justify-center">
        <span className="font-heading text-xs sm:text-[13px] font-medium text-center text-[#1A1A1A] max-w-[105px] sm:max-w-[125px] leading-snug group-hover:text-[#5C0F1C] group-hover:font-semibold transition-colors line-clamp-2">
          {category.label}
        </span>
      </div>
    </motion.a>
  );
};

export default CategoryIconCard;
