'use client';
import React from 'react';
import { ProductCard } from '@/components/new-arrivals/ProductCard';
import type { ProductItem } from '@/components/new-arrivals/ProductGrid';

import emeraldKanjivaramImg from '@/assets/images/new-arrivals/emerald-green-kanjivaram.webp';
import deepNavyChecksImg from '@/assets/images/new-arrivals/deep-royal-navy-gold-checks.webp';
import bottleGreenImg from '@/assets/images/new-arrivals/bottle-green-kanchipuram.webp';
import fuchsiaMagentaImg from '@/assets/images/new-arrivals/fuchsia-magenta-kanchipuram.webp';
import crimsonIkatImg from '@/assets/images/new-arrivals/crimson-ikat-pure-silk.webp';
import royalNavyImg from '@/assets/images/new-arrivals/royal-navy-pochampally.webp';
import mustardBanarasiImg from '@/assets/images/new-arrivals/mustard-yellow-banarasi.webp';
import periwinkleBlueImg from '@/assets/images/new-arrivals/soft-periwinkle-blue-silver.webp';

export const KANCHIPURAM_PRODUCTS: ProductItem[] = [
  {
    id: 'kc-1',
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    eyebrow: 'TRADITIONAL MAYA BORDER TEMPLE KANCHIPURAM',
    title: 'Crimson Ikat Temple Maple Border Kanchipuram',
    description: 'Deep crimson canvas with authentic korvai border and dense gold rudraksha pallu — a timeless temple saree.',
    price: '₹46,500',
    emi: '₹2,248/mo',
    category: 'KANCHIPURAM SILKS',
    image: crimsonIkatImg.src,
  },
  {
    id: 'kc-2',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KATTAM (CHECKS)',
    eyebrow: 'MUPPAGAM ZARI BORDER KANJIVARAM',
    title: 'Thaazam & Gold Checks Zari Buttas Kanchipuram Silk',
    description: 'Classic gold kattam on rich thaazam (yellow) ground with pure zari border — the quintessential Kanchipuram.',
    price: '₹54,700',
    emi: '₹2,643/mo',
    category: 'KANCHIPURAM SILKS',
    image: mustardBanarasiImg.src,
  },
  {
    id: 'kc-3',
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    eyebrow: 'AUTHENTIC KORVAI TEMPLE BORDERS',
    title: 'Bottle Green Veldhari Kanjivaram Kanchipuram',
    description: 'Interlocked korvai technique with Mayil (peacock) and Yali (lion) on lush bottle green — a masterwork.',
    price: '₹72,000',
    emi: '₹3,478/mo',
    category: 'KANCHIPURAM SILKS',
    image: bottleGreenImg.src,
  },
  {
    id: 'kc-4',
    badge: 'NEW ARRIVAL',
    tag: 'PURE SILK MARK',
    eyebrow: 'CRIMSON & PURPLE VASI MADI KANCHIPURAM',
    title: 'Crimson and Purple Vasi Madi Kanjivaram Kanchipuram',
    description: 'Dramatic contrast vasi-madi half-and-half weave in crimson and royal purple with heavy zari.',
    price: '₹48,800',
    emi: '₹2,358/mo',
    category: 'KANCHIPURAM SILKS',
    image: fuchsiaMagentaImg.src,
  },
  {
    id: 'kc-5',
    badge: 'MASTERPIECE',
    tag: 'HEAVY PALLU',
    eyebrow: 'TRADITIONAL ANNAM BORDER KANCHIPURAM',
    title: 'Fuchsia Rani Pink Pure Zari Annam Kanchipuram',
    description: 'Vibrant rani-pink body with swan (Annam) motif border and dense buttas — ideal for weddings.',
    price: '₹58,000',
    emi: '₹2,802/mo',
    category: 'KANCHIPURAM SILKS',
    image: emeraldKanjivaramImg.src,
  },
  {
    id: 'kc-6',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KATTAM (CHECKS)',
    eyebrow: 'MUPPAGAM RUBY RED & GOLD BORDER',
    title: 'Deep Royal Navy & Gold Zari Checks Kanjivaram Saree',
    description: 'Palatial navy Kanchipuram interlaced with pure gold kattam grids — heirloom craftsmanship at its finest.',
    price: '₹66,000',
    emi: '₹3,189/mo',
    category: 'KANCHIPURAM SILKS',
    image: deepNavyChecksImg.src,
  },
  {
    id: 'kc-7',
    badge: 'NEW ARRIVAL',
    tag: 'VELDHARI STRIPES',
    eyebrow: 'GLEAMING GOLD VELDHARI WOVEN BANDS',
    title: 'Peacock Green Gold Veldhari Kanchipuram Saree',
    description: 'Rich peacock green with parallel gold veldhari stripes and temple border — vibrant and traditional.',
    price: '₹38,000',
    emi: '₹1,836/mo',
    category: 'KANCHIPURAM SILKS',
    image: royalNavyImg.src,
  },
  {
    id: 'kc-8',
    badge: 'NEW ARRIVAL',
    tag: 'SILVER ZARI BUTTAS',
    eyebrow: 'DELICATE PASTEL MULBERRY SILK WEAVE',
    title: 'Soft Periwinkle Blue Silver Zari Butta Kanchipuram Saree',
    description: 'Pastel periwinkle canvas with intricate silver geometric motifs — understated elegance in pure silk.',
    price: '₹28,200',
    emi: '₹1,362/mo',
    category: 'KANCHIPURAM SILKS',
    image: periwinkleBlueImg.src,
  },
];

export const KANCHIPURAM_SUB_PRODUCTS: Record<string, ProductItem[]> = {
  'ALL KANCHIPURAM': KANCHIPURAM_PRODUCTS,
  'KORVAI SAREES':   KANCHIPURAM_PRODUCTS.filter((_, i) => [0, 2, 4].includes(i)),
  'BRIDAL SILK':     KANCHIPURAM_PRODUCTS.filter((_, i) => [1, 3, 4, 5].includes(i)),
  'CLASSIC PLAIN':   KANCHIPURAM_PRODUCTS.filter((_, i) => [6, 7].includes(i)),
  'CONTRAST BORDER': KANCHIPURAM_PRODUCTS.filter((_, i) => [3, 5, 0].includes(i)),
  'WEDDING SILK':    KANCHIPURAM_PRODUCTS.filter((_, i) => [1, 2, 4, 5].includes(i)),
  'FESTIVAL SILK':   KANCHIPURAM_PRODUCTS.filter((_, i) => [0, 6, 7].includes(i)),
};

interface KanchipuramProductGridProps {
  products: ProductItem[];
  totalProductsCount?: number;
  onClearFilters?: () => void;
}

export const KanchipuramProductGrid: React.FC<KanchipuramProductGridProps> = ({
  products,
  totalProductsCount = 64,
  onClearFilters,
}) => {
  return (
    <div className="py-10 bg-[#FAF7F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {products.length > 0 ? (
          <>
            {/* 4-column responsive grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
              {products.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>

            {/* Below grid: summary + CTA + pagination */}
            <div className="mt-14 pt-8 border-t border-[#E5E0D8] text-center flex flex-col items-center">
              <p className="font-serif italic text-sm text-[#5C554D] mb-5">
                Showing {products.length} of {totalProductsCount} Kanchipuram creations curated for this season
              </p>

              <button
                type="button"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer mb-8"
              >
                <span>EXPLORE MORE KANCHIPURAM TREASURES</span>
                <span className="text-gold font-bold">↓</span>
              </button>

              {/* Pagination */}
              <div className="flex items-center justify-center gap-2 text-xs font-heading font-medium">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      n === 1
                        ? 'bg-[#4A0A14] text-cream-100 font-bold shadow-xs'
                        : 'bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14] hover:text-[#4A0A14]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <span className="px-1 text-gray-400">…</span>
                <button
                  type="button"
                  className="w-8 h-8 rounded-full bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14] hover:text-[#4A0A14] flex items-center justify-center transition-colors cursor-pointer"
                >
                  8
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Empty Filter State */
          <div className="max-w-lg mx-auto py-16 px-6 text-center rounded-3xl bg-white/80 border border-[#E7DDCA] shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border border-gold/40 flex items-center justify-center text-gold mx-auto mb-4 shadow-2xs">
              <span className="font-display italic text-2xl text-[#8A6A1F]">✥</span>
            </div>
            <h3 className="font-display italic text-2xl text-[#1A1A1A] mb-2">
              No Sarees Match Your Filters
            </h3>
            <p className="font-serif italic text-sm text-[#6B655C] leading-relaxed mb-6">
              Try adjusting your price range, zari purity, or color selection to view matching Kanchipuram sarees.
            </p>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-2 px-8 py-3 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.18em] uppercase rounded-full shadow-md transition-all duration-200 cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
