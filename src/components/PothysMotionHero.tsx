'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { m, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Eye,
} from 'lucide-react';
import { getAllProducts } from '@/data/catalog';
import { assetPath } from '@/lib/assetPath';
import { useStore } from '@/context/StoreContext';
import type { NewArrivalProduct } from '@/data/content';

const SILK_EASE = [0.16, 1, 0.3, 1] as const;

interface ShowcasePiece {
  id: string;
  shortName: string;
  colorwayCode: string;
  swatchColor: string;
  eyebrow: string;
  line1: string;
  line2: string;
  description: string;
  duration: string;
  sku: string;
  product: NewArrivalProduct;
}

const SWATCHES = [
  { shortName: 'Samudrika', code: '01 CRIMSON SOVEREIGN', color: '#7A1C24', duration: '48 Man-Days' },
  { shortName: 'Parampara', code: '02 EMERALD TEMPLE', color: '#1B4D3E', duration: '42 Man-Days' },
  { shortName: 'Kurtis', code: '03 ROYAL SAPPHIRE', color: '#1D3566', duration: '36 Man-Days' },
  { shortName: 'Men’s Edit', code: '04 MAGENTA HERITAGE', color: '#8E1C5A', duration: '32 Man-Days' },
];

export const PothysMotionHero: React.FC = () => {
  const { addToCart, formatPrice } = useStore();

  const pieces: ShowcasePiece[] = useMemo(() => {
    const all = getAllProducts();
    const samudrika = all.find((p) => p.categorySlug === 'samudrika-pattu') || all[0];
    const parampara =
      all.find((p) => p.categorySlug === 'parampara-pattu-silk-sarees') || all[1] || samudrika;
    const kurtis = all.find((p) => p.categorySlug === 'kurtis') || all[2] || samudrika;
    const mens = all.find((p) => p.categorySlug === 'mens-wear') || all[3] || samudrika;

    const raw = [
      {
        p: samudrika,
        l1: 'Vaira Oosi',
        l2: 'Samudrika Silk',
        eyebrow: 'THE SOVEREIGN BRIDAL LOOM • POTHYS',
        desc: 'Handwoven by hereditary master artisans with sovereign 24K gold zari, sacred temple korvai interlocking, and pure 3-ply mulberry warp.',
      },
      {
        p: parampara,
        l1: 'Parampara',
        l2: 'Heritage Weave',
        eyebrow: 'HERITAGE PATTU ARCHIVE • POTHYS',
        desc: 'Timeless Kanchipuram artistry blending auspicious temple motifs, luminous zari pallus, and heirloom mulberry silk.',
      },
      {
        p: kurtis,
        l1: 'Festive',
        l2: 'Designer Kurtis',
        eyebrow: 'WOMEN’S CONTEMPORARY EDIT • POTHYS',
        desc: 'Tailored silhouettes with intricate embroidery, breathable handloom weaves, and effortless modern grace.',
      },
      {
        p: mens,
        l1: 'Tailored',
        l2: 'Bros of Pothys',
        eyebrow: 'MEN’S & RUNWAY COLLECTION • POTHYS',
        desc: 'Refined lyocell-linen shirts, pure silk dhotis, and festive kurtas designed for modern celebrations.',
      },
    ];

    return raw.map((item, idx) => ({
      id: item.p.id,
      shortName: SWATCHES[idx].shortName,
      colorwayCode: SWATCHES[idx].code,
      swatchColor: SWATCHES[idx].color,
      eyebrow: item.eyebrow,
      line1: item.l1,
      line2: item.l2,
      description: item.desc,
      duration: SWATCHES[idx].duration,
      sku: `POT-${String(8821 + idx * 14)}`,
      product: item.p,
    }));
  }, []);

  const [pieceIdx, setPieceIdx] = useState(0);

  const current = pieces[pieceIdx] || pieces[0];

  return (
    <section className="relative w-full overflow-hidden bg-[#120B0D] text-[#FAF6EE] border-b border-[#2E1E22] min-h-[calc(100svh-104px)] lg:min-h-[calc(100svh-104px)] flex flex-col justify-between">
      {/* Atmospheric Flagship Backdrop + Woven Gold Ambient Glow */}
      <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <m.img
          src={assetPath('/images/pothys-store-entrance.jpg')}
          alt=""
          initial={{ scale: 1.08 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 16, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="w-full h-full object-cover object-center opacity-22"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 74% 42%, rgba(229,193,88,0.16) 0%, rgba(122,28,36,0.22) 34%, rgba(18,11,13,0.96) 76%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #E5C158 1px, transparent 1px), linear-gradient(to bottom, #E5C158 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* Main Split Couture Layout - Full Screen Auto Responsive, Left-Aligned Bold */}
      <div className="relative z-10 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Minimalist Bold Editorial Headline, Switcher, Price & CTAs */}
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-center items-start text-left">
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SILK_EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E5C158]/40 bg-[#E5C158]/10 text-[#E5C158] text-[10px] font-bold uppercase tracking-[0.2em] w-fit"
          >
            <Sparkles className="w-3 h-3" />
            <span>Kanchipuram Archival Edition</span>
          </m.div>

          <AnimatePresence mode="popLayout">
            <m.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="space-y-3"
            >
              <h1 className="font-serif text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[0.96] tracking-tight font-bold">
                <span className="block text-[#FAF6EE] font-bold">{current.line1}</span>
                <span className="block italic text-[#E5C158] font-bold mt-1">
                  {current.line2}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[#CFC4B4] leading-relaxed max-w-md line-clamp-2 font-medium">
                {current.description}
              </p>
            </m.div>
          </AnimatePresence>

          {/* Compact Curated Edit Switcher */}
          <div className="w-full max-w-lg grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {pieces.map((p, idx) => {
              const selected = idx === pieceIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPieceIdx(idx)}
                  aria-label={p.colorwayCode}
                  className={`group flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-white/14 border-[#E5C158] text-white shadow-[0_0_24px_rgba(229,193,88,0.18)]'
                      : 'bg-white/[0.04] border-white/15 text-[#C8BBA8] hover:bg-white/[0.08] hover:border-white/30'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full shrink-0 border border-white/60 transition-transform ${
                      selected ? 'scale-110' : 'group-hover:scale-105'
                    }`}
                    style={{ backgroundColor: p.swatchColor }}
                  />
                  <span className="text-[11px] font-bold truncate">{p.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Price + Primary Actions */}
          <div className="pt-3 flex flex-wrap items-center gap-5 border-t border-white/15 w-full max-w-lg">
            <div className="shrink-0 pr-5 border-r border-white/15">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89A88]">
                Price
              </p>
              <p className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF6EE] leading-none mt-1">
                {formatPrice(current.product.price)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => addToCart(current.product, 1)}
                className="group inline-flex items-center gap-2 bg-[#E5C158] text-[#120B0D] px-6 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] hover:bg-[#F3D77E] transition-colors cursor-pointer shadow-[0_10px_30px_rgba(229,193,88,0.25)]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </button>

              <Link
                href={`/product/${current.product.id}`}
                className="inline-flex items-center gap-2 border border-white/25 bg-white/5 px-5 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-[#FAF6EE] hover:border-[#E5C158] hover:text-[#E5C158] transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Details</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Arch Showcase Image */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, ease: SILK_EASE }}
            data-product-card="true"
            className="relative w-full max-w-[400px] sm:max-w-[440px] lg:max-w-[480px] xl:max-w-[510px] rounded-t-[140px] sm:rounded-t-[160px] rounded-b-[28px] p-2 sm:p-2.5 bg-gradient-to-b from-[#E5C158]/45 via-[#E5C158]/15 to-white/10 shadow-[0_28px_80px_-16px_rgba(0,0,0,0.75)]"
          >
            <div className="relative rounded-t-[132px] sm:rounded-t-[152px] rounded-b-[22px] overflow-hidden bg-[#1D1215] aspect-[4/5] sm:aspect-[4/4.8] max-h-[calc(100svh-220px)]">
              <AnimatePresence mode="popLayout">
                <m.img
                  key={current.id}
                  src={current.product.image}
                  alt={`${current.line1} ${current.line2}`}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: SILK_EASE }}
                  className="w-full h-full object-cover object-top"
                />
              </AnimatePresence>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
};
