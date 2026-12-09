'use client';
import React from 'react';
import { ProductCard } from './ProductCard';

import crimsonIkatImg from '@/assets/images/new-arrivals/crimson-ikat-pure-silk.webp';
import mustardBanarasiImg from '@/assets/images/new-arrivals/mustard-yellow-banarasi.webp';
import emeraldKanjivaramImg from '@/assets/images/new-arrivals/emerald-green-kanjivaram.webp';
import royalNavyPochampallyImg from '@/assets/images/new-arrivals/royal-navy-pochampally.webp';
import fuchsiaMagentaImg from '@/assets/images/new-arrivals/fuchsia-magenta-kanchipuram.webp';
import deepNavyChecksImg from '@/assets/images/new-arrivals/deep-royal-navy-gold-checks.webp';
import bottleGreenImg from '@/assets/images/new-arrivals/bottle-green-kanchipuram.webp';
import periwinkleBlueImg from '@/assets/images/new-arrivals/soft-periwinkle-blue-silver.webp';

export interface ProductItem {
  id: string;
  badge: 'NEW ARRIVAL' | 'MASTERPIECE' | 'HERITAGE HEIRLOOMS';
  tag: string;
  eyebrow: string;
  title: string;
  description: string;
  price: string;
  emi: string;
  category: 'BRIDAL' | 'KANCHIPURAM SILKS' | 'SOFT SILK' | 'POCHAMPALLY IKAT' | 'BANARASI BROCADE' | 'ALL';
  image: string;
}

export const NEW_ARRIVALS_PRODUCTS: ProductItem[] = [
  {
    id: 'na-1',
    badge: 'NEW ARRIVAL',
    tag: 'PURE SILK MARK',
    eyebrow: 'DOUBLE IKAT PATOLA & ZARI BORDER',
    title: 'Crimson Ikat Pure Silk Saree',
    description: 'Geometric diamond ikat with tested pure gold temple pallu.',
    price: '₹28,500',
    emi: '₹1,380/mo',
    category: 'POCHAMPALLY IKAT',
    image: crimsonIkatImg.src,
  },
  {
    id: 'na-2',
    badge: 'NEW ARRIVAL',
    tag: 'KADHWA BROCADE',
    eyebrow: 'BANARASI KATAN FLORAL JAAL',
    title: 'Mustard Yellow Banarasi Floral Zari Brocade',
    description: 'Dense antique beaten gold zari creepers with katori border.',
    price: '₹34,200',
    emi: '₹1,650/mo',
    category: 'BANARASI BROCADE',
    image: mustardBanarasiImg.src,
  },
  {
    id: 'na-3',
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    eyebrow: 'AUTHENTIC KORVAI TEMPLE BORDERS',
    title: 'Emerald Green Kanjivaram Temple Border Saree',
    description: 'Interlocked warp & weft with Mayil (peacock) & Yali motifs.',
    price: '₹42,000',
    emi: '₹2,030/mo',
    category: 'KANCHIPURAM SILKS',
    image: emeraldKanjivaramImg.src,
  },
  {
    id: 'na-4',
    badge: 'NEW ARRIVAL',
    tag: 'PURE HANDLOOM',
    eyebrow: 'TELIA RUMAAL HANDWOVEN INFLUENCE',
    title: 'Royal Navy Pochampally Ikat',
    description: 'Deep indigo body patterned with intricate geometric flora.',
    price: '₹26,800',
    emi: '₹1,295/mo',
    category: 'POCHAMPALLY IKAT',
    image: royalNavyPochampallyImg.src,
  },
  {
    id: 'na-5',
    badge: 'NEW ARRIVAL',
    tag: 'HEAVY PALLU',
    eyebrow: 'TRADITIONAL PEACOCK & RUDRAKSHA PALLU',
    title: 'Fuchsia Magenta Kanchipuram Antique Zari',
    description: 'Vibrant rani pink tone paired with rich antique gold border stripes.',
    price: '₹38,900',
    emi: '₹1,880/mo',
    category: 'BRIDAL',
    image: fuchsiaMagentaImg.src,
  },
  {
    id: 'na-6',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KATTAM (CHECKS)',
    eyebrow: 'MUPPAGAM RUBY RED & GOLD BORDER',
    title: 'Deep Royal Navy & Gold Zari Checks Saree',
    description: 'Palatial navy kanchipuram interlaced with pure gold kattam grids.',
    price: '₹45,500',
    emi: '₹2,200/mo',
    category: 'KANCHIPURAM SILKS',
    image: deepNavyChecksImg.src,
  },
  {
    id: 'na-7',
    badge: 'NEW ARRIVAL',
    tag: 'VELDHARI STRIPES',
    eyebrow: 'GLEAMING GOLD VELDHARI WOVEN BANDS',
    title: 'Bottle Green Pure Kanchipuram Festive Saree',
    description: 'Rich lustrous bottle green body with shimmering fine gold stripes.',
    price: '₹32,000',
    emi: '₹1,550/mo',
    category: 'SOFT SILK',
    image: bottleGreenImg.src,
  },
  {
    id: 'na-8',
    badge: 'NEW ARRIVAL',
    tag: 'SILVER ZARI BUTTAS',
    eyebrow: 'DELICATE PASTEL MULBERRY SILK WEAVE',
    title: 'Soft Periwinkle Blue Silver Zari Butta Saree',
    description: 'Pastel periwinkle canvas illuminated with geometric silver motifs.',
    price: '₹24,500',
    emi: '₹1,180/mo',
    category: 'SOFT SILK',
    image: periwinkleBlueImg.src,
  },
];

interface ProductGridProps {
  products: ProductItem[];
  totalProductsCount?: number;
  onExploreMore?: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  totalProductsCount = 24,
  onExploreMore,
}) => {
  return (
    <div className="py-10 bg-[#FAF7F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 4-Column Grid (responsive: 2 on tablet, 1 on mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {products.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>

        {/* Below Grid Summary, Explore More & Pagination */}
        <div className="mt-14 pt-8 border-t border-[#E5E0D8] text-center flex flex-col items-center">
          {/* Summary Count Text */}
          <p className="font-serif italic text-sm text-[#5C554D] mb-5">
            Showing {products.length} of {totalProductsCount} creations curated for this season
          </p>

          {/* Solid Dark Maroon CTA Button */}
          <button
            type="button"
            onClick={onExploreMore}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer mb-8"
          >
            <span>EXPLORE MORE TREASURES</span>
            <span className="text-gold font-bold">↓</span>
          </button>

          {/* Pagination Row */}
          <div className="flex items-center justify-center gap-2 text-xs font-heading font-medium">
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-[#4A0A14] text-cream-100 font-bold flex items-center justify-center shadow-xs cursor-pointer"
            >
              1
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14] hover:text-[#4A0A14] flex items-center justify-center transition-colors cursor-pointer"
            >
              2
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14] hover:text-[#4A0A14] flex items-center justify-center transition-colors cursor-pointer"
            >
              3
            </button>
            <span className="px-1 text-gray-400">…</span>
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14] hover:text-[#4A0A14] flex items-center justify-center transition-colors cursor-pointer"
            >
              8
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
