'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';

import crimsonImg from '@/assets/images/new-arrivals/crimson-ikat-pure-silk.webp';
import mustardImg from '@/assets/images/new-arrivals/mustard-yellow-banarasi.webp';
import emeraldImg from '@/assets/images/new-arrivals/emerald-green-kanjivaram.webp';
import navyImg from '@/assets/images/new-arrivals/deep-royal-navy-gold-checks.webp';
import fuchsiaImg from '@/assets/images/new-arrivals/fuchsia-magenta-kanchipuram.webp';
import bottleGreenImg from '@/assets/images/new-arrivals/bottle-green-kanchipuram.webp';

interface DealProduct {
  id: string;
  image: string;
  badge: string;
  tag: string;
  title: string;
  originalPrice: string;
  salePrice: string;
  discount: string;
  stock: number;
}

const DEAL_PRODUCTS: DealProduct[] = [
  {
    id: 'dot-1',
    image: crimsonImg.src,
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    title: 'Crimson Temple Border Kanjivaram',
    originalPrice: '₹46,500',
    salePrice: '₹37,200',
    discount: '20% OFF',
    stock: 3,
  },
  {
    id: 'dot-2',
    image: mustardImg.src,
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KADHWA BROCADE',
    title: 'Mustard Gold Antique Banarasi Saree',
    originalPrice: '₹34,200',
    salePrice: '₹28,050',
    discount: '18% OFF',
    stock: 5,
  },
  {
    id: 'dot-3',
    image: emeraldImg.src,
    badge: 'MASTERPIECE',
    tag: 'KORVAI WEAVE',
    title: 'Emerald Kanjivaram Temple Saree',
    originalPrice: '₹42,000',
    salePrice: '₹35,700',
    discount: '15% OFF',
    stock: 2,
  },
  {
    id: 'dot-4',
    image: navyImg.src,
    badge: 'HERITAGE HEIRLOOMS',
    tag: 'KATTAM (CHECKS)',
    title: 'Royal Navy Gold Zari Checks Saree',
    originalPrice: '₹45,500',
    salePrice: '₹38,675',
    discount: '15% OFF',
    stock: 6,
  },
  {
    id: 'dot-5',
    image: fuchsiaImg.src,
    badge: 'NEW ARRIVAL',
    tag: 'HEAVY PALLU',
    title: 'Fuchsia Kanchipuram Antique Zari',
    originalPrice: '₹38,900',
    salePrice: '₹31,120',
    discount: '20% OFF',
    stock: 4,
  },
  {
    id: 'dot-6',
    image: bottleGreenImg.src,
    badge: 'NEW ARRIVAL',
    tag: 'VELDHARI STRIPES',
    title: 'Bottle Green Festive Kanchipuram',
    originalPrice: '₹32,000',
    salePrice: '₹27,200',
    discount: '15% OFF',
    stock: 7,
  },
];

const DealCard: React.FC<{ product: DealProduct; index: number }> = ({ product, index }) => {
  const [wishlisted, setWishlisted] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.1 }}
      className="group flex flex-col bg-white rounded-[16px] overflow-hidden border border-[#E7DDCA]/70 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shrink-0 w-[240px] sm:w-auto"
    >
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F5EFE3]">
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0 z-0 block cursor-pointer group/img"
          aria-label={`View ${product.title}`}
        >
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover/img:scale-106 transition-transform duration-700 ease-out"
          />
        </Link>

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          <span
            className={`px-2.5 py-1 rounded-full text-[9px] font-heading font-bold tracking-wider uppercase shadow-xs ${
              product.badge === 'MASTERPIECE'
                ? 'bg-[#1F3D2B] text-cream-100'
                : product.badge === 'HERITAGE HEIRLOOMS'
                ? 'bg-[#4A0A14] text-gold border border-gold/40'
                : 'bg-[#5C0F1C] text-cream-100'
            }`}
          >
            {product.badge}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-cream-100/90 text-[9px] font-heading font-semibold tracking-wider text-[#3D0A12] border border-[#D5CEC4]/80 shadow-2xs">
            {product.tag}
          </span>
        </div>

        {/* Discount chip */}
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#B23A2E] text-white font-heading text-[9px] font-bold tracking-wider uppercase shadow-md z-10 pointer-events-none">
          {product.discount}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setWishlisted(!wishlisted); }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 border border-white/60 flex items-center justify-center shadow-xs cursor-pointer active:scale-90 transition-all z-20"
        >
          <Heart className={`w-4 h-4 transition-colors ${wishlisted ? 'fill-[#6B1220] text-[#6B1220]' : 'text-charcoal'}`} />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-grow">
        <Link href={`/product/${product.id}`} className="hover:text-[#4A0A14] transition-colors">
          <h3 className="font-display font-medium text-base text-[#2A2622] leading-snug line-clamp-2 mb-2">
            {product.title}
          </h3>
        </Link>

        {/* Stock urgency */}
        <p className="font-body text-[11px] text-[#B23A2E] font-semibold mb-3">
          ONLY {product.stock} LEFT
        </p>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-4">
          <span className="font-display font-semibold text-xl text-[#2A2622] tracking-tight">
            {product.salePrice}
          </span>
          <span className="font-body text-xs text-[#9A9189] line-through">
            {product.originalPrice}
          </span>
        </div>

        {/* CTA */}
        <Link
          href={`/product/${product.id}`}
          className="w-full py-2.5 bg-[#4A0A14] hover:bg-[#5C0F1C] text-cream-100 font-heading text-[10px] font-bold tracking-[0.18em] uppercase rounded-full shadow hover:scale-105 active:scale-95 transition-all duration-300 text-center block mt-auto"
        >
          VIEW PRODUCT DETAILS
        </Link>
      </div>
    </motion.div>
  );
};

export const DealOfTheDay: React.FC = () => {
  return (
    <section id="deal-of-day" className="py-14 bg-[#FAF7F0] border-t border-[#E5E0D8]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-end justify-between mb-7">
          <div>
            <p className="font-body text-[11px] uppercase tracking-[0.25em] text-[#C9A227] font-semibold mb-1">
              LIMITED TIME
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#1A1A1A]">
              Deal of the Day — Vanishing Handloom Creations
            </h2>
          </div>
          <Link
            href="/collections/new-arrivals"
            className="hidden sm:inline-flex font-heading text-xs tracking-wider text-[#4A0A14] hover:text-[#6B1220] uppercase font-semibold whitespace-nowrap ml-4 underline underline-offset-2"
          >
            View All
          </Link>
        </div>

        {/* Horizontal scroll grid on mobile, 4-col on desktop */}
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5 overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
          {DEAL_PRODUCTS.map((p, idx) => (
            <DealCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
