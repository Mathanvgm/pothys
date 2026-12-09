'use client';
import React from 'react';
import { ProductCard } from '@/components/new-arrivals/ProductCard';
import type { ProductItem } from '@/components/new-arrivals/ProductGrid';

// ── Bridal product images (reuse existing assets) ──────────────────────────
import fuchsiaMagentaImg from '@/assets/images/new-arrivals/fuchsia-magenta-kanchipuram.webp';
import emeraldKanjivaramImg from '@/assets/images/new-arrivals/emerald-green-kanjivaram.webp';
import deepNavyChecksImg from '@/assets/images/new-arrivals/deep-royal-navy-gold-checks.webp';
import crimsonIkatImg from '@/assets/images/new-arrivals/crimson-ikat-pure-silk.webp';
import mustardBanarasiImg from '@/assets/images/new-arrivals/mustard-yellow-banarasi.webp';
import royalNavyImg from '@/assets/images/new-arrivals/royal-navy-pochampally.webp';
import bottleGreenImg from '@/assets/images/new-arrivals/bottle-green-kanchipuram.webp';
import periwinkleBlueImg from '@/assets/images/new-arrivals/soft-periwinkle-blue-silver.webp';

// ── Category-image imports for collection thumbnails ──────────────────────
import weddingKanchipuramImg from '@/assets/images/collections/wedding-kanchipuram-silk.webp';
import allKanchipuramImg from '@/assets/images/collections/all-kanchipuram-silk.webp';

export const BRIDAL_PRODUCTS: ProductItem[] = [
  {
    id: 'br-1',
    badge: 'MASTERPIECE',
    tag: 'HEAVY PALLU',
    eyebrow: 'TRADITIONAL PEACOCK & RUDRAKSHA PALLU',
    title: 'Crimson Bridal Kanchipuram with Pure Gold Zari',
    description: 'Resplendent deep crimson body with peacock & floral pallu in beaten gold zari — the quintessential bridal silk.',
    price: '₹68,500',
    emi: '₹3,310/mo',
    category: 'BRIDAL',
    image: crimsonIkatImg.src,
  },
  {
    id: 'br-2',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KORVAI WEAVE',
    eyebrow: 'MANGO BUTTA KORVAI BORDER',
    title: 'Mustard Gold Antique Banarasi Bridal Saree',
    description: 'Opulent mustard with interlocked korvai borders and dense antique gold brocade — a trousseau essential.',
    price: '₹54,200',
    emi: '₹2,618/mo',
    category: 'BRIDAL',
    image: mustardBanarasiImg.src,
  },
  {
    id: 'br-3',
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    eyebrow: 'AUTHENTIC KORVAI TEMPLE BORDERS',
    title: 'Enchantment of Teal Kanjivaram Bridal Saree',
    description: 'Interlocked warp & weft with Mayil (peacock) and Yali motifs on lush teal canvas — paired with gold border.',
    price: '₹82,000',
    emi: '₹3,962/mo',
    category: 'BRIDAL',
    image: emeraldKanjivaramImg.src,
  },
  {
    id: 'br-4',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KATTAM (CHECKS)',
    eyebrow: 'MUPPAGAM RUBY RED & GOLD BORDER',
    title: 'Royal Navy & Gold Zari Bridal Pattu Saree',
    description: 'Palatial navy Kanchipuram interlaced with pure gold kattam grids — heirloom quality for the modern bride.',
    price: '₹74,800',
    emi: '₹3,614/mo',
    category: 'BRIDAL',
    image: deepNavyChecksImg.src,
  },
  {
    id: 'br-5',
    badge: 'MASTERPIECE',
    tag: 'HEAVY PALLU',
    eyebrow: 'TRADITIONAL PEACOCK & RUDRAKSHA PALLU',
    title: 'Fuchsia Magenta Kanchipuram Antique Zari',
    description: 'Vibrant rani-pink tone paired with rich antique gold border stripes and temple-style buttas throughout.',
    price: '₹62,900',
    emi: '₹3,038/mo',
    category: 'BRIDAL',
    image: fuchsiaMagentaImg.src,
  },
  {
    id: 'br-6',
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'PURE HANDLOOM',
    eyebrow: 'TELIA RUMAAL HANDWOVEN INFLUENCE',
    title: 'Deep Navy & Zari Gold Bridal Pochampally Saree',
    description: 'Handwoven deep indigo with geometric gold interlocking — a strikingly contemporary bridal choice.',
    price: '₹58,300',
    emi: '₹2,816/mo',
    category: 'BRIDAL',
    image: royalNavyImg.src,
  },
  {
    id: 'br-7',
    badge: 'NEW ARRIVAL',
    tag: 'VELDHARI STRIPES',
    eyebrow: 'GLEAMING GOLD VELDHARI WOVEN BANDS',
    title: 'Bottle Green Pure Kanchipuram Bridal Festive Saree',
    description: 'Lush bottle green body with shimmering fine gold veldhari stripes — perfect for reception or mehendi.',
    price: '₹48,000',
    emi: '₹2,319/mo',
    category: 'BRIDAL',
    image: bottleGreenImg.src,
  },
  {
    id: 'br-8',
    badge: 'NEW ARRIVAL',
    tag: 'SILVER ZARI BUTTAS',
    eyebrow: 'DELICATE PASTEL MULBERRY SILK WEAVE',
    title: 'Silk Periwinkle Blue Silver Zari Bridal Court Saree',
    description: 'Pastel periwinkle canvas illuminated with fine geometric silver motifs — for the modern minimalist bride.',
    price: '₹38,200',
    emi: '₹1,846/mo',
    category: 'BRIDAL',
    image: periwinkleBlueImg.src,
  },
];

// Extra set used when filtering by sub-category (mapped to the same images for demo)
export const BRIDAL_SUB_PRODUCTS: Record<string, ProductItem[]> = {
  'ALL BRIDAL': BRIDAL_PRODUCTS,
  'KANCHIPURAM SILK': BRIDAL_PRODUCTS.filter((_, i) => [0, 2, 3, 4, 6].includes(i)),
  'BANARASI BROCADE': BRIDAL_PRODUCTS.filter((_, i) => [1, 5].includes(i)),
  'SOFT SILK': BRIDAL_PRODUCTS.filter((_, i) => [6, 7].includes(i)),
  'POCHAMPALLY IKAT': BRIDAL_PRODUCTS.filter((_, i) => [5].includes(i)),
  'PATTU PAVADAI': BRIDAL_PRODUCTS.filter((_, i) => [2, 3].includes(i)),
  'WEDDING LEHENGAS': BRIDAL_PRODUCTS.filter((_, i) => [0, 1, 4].includes(i)),
};

// ── Suppressed import warnings — images used in collection strip below ─────
void weddingKanchipuramImg;
void allKanchipuramImg;

interface BridalProductGridProps {
  products: ProductItem[];
  totalProductsCount?: number;
}

export const BridalProductGrid: React.FC<BridalProductGridProps> = ({
  products,
  totalProductsCount = 48,
}) => {
  return (
    <div className="py-10 bg-[#FAF7F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 4-column responsive grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {products.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>

        {/* Below-grid summary + CTA + pagination */}
        <div className="mt-14 pt-8 border-t border-[#E5E0D8] text-center flex flex-col items-center">
          <p className="font-serif italic text-sm text-[#5C554D] mb-5">
            Showing {products.length} of {totalProductsCount} bridal creations curated for this wedding
          </p>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer mb-8"
          >
            <span>EXPLORE MORE BRIDAL SILKS</span>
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
              6
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
