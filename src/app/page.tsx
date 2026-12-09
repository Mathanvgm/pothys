'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Sparkles, ShieldCheck, Truck, Award } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PothysMotionHero } from '@/components/PothysMotionHero';
import { StridePothysExperience } from '@/components/StridePothysExperience';
import { PothysMediaShowcase } from '@/components/PothysMediaShowcase';
import { getProductsByCollection } from '@/data/catalog';
import { CATEGORIES, newArrivals } from '@/data/content';
import { useStore } from '@/context/StoreContext';
import {
  RevealMask,
  StaggerGrid,
  StaggerItem,
  FloatCard,
  SectionHeader,
} from '@/components/motion/MotionPrimitives';

export default function HomePage() {
  const { addToCart, toggleWishlist, wishlist, formatPrice } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151413] font-sans antialiased">
      <Header />

      <main className="flex-grow">
        {/* MotionSites-inspired Pothys Editorial Hero */}
        <PothysMotionHero />

        {/* Stride-style 3D Travelling Animation for Pothys Collections */}
        <StridePothysExperience />

        {/* Pothys Official 1080p Campaign Videos & Banners */}
        <PothysMediaShowcase />

        {/* Trust Strip */}
        <section className="border-b border-[#E8E2DA] bg-white">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#7A1C24] shrink-0" />
              <div>
                <p className="font-semibold uppercase tracking-wider">Silk Mark Certified</p>
                <p className="text-[#66625C]">100% Authentic Pure Mulberry Silk &amp; Zari</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#7A1C24] shrink-0" />
              <div>
                <p className="font-semibold uppercase tracking-wider">Worldwide Express</p>
                <p className="text-[#66625C]">Insured doorstep delivery across India &amp; abroad</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-[#7A1C24] shrink-0" />
              <div>
                <p className="font-semibold uppercase tracking-wider">Pothys Heritage</p>
                <p className="text-[#66625C]">Curated silk weaves, women&apos;s, men&apos;s &amp; kids attire</p>
              </div>
            </div>
          </div>
        </section>

        {/* Signature Collections */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
          <SectionHeader
            eyebrow="Curated Weaves &amp; Departments"
            title="Shop by Collection"
            subtitle="Explore Pothys’ signature silk collections alongside women’s kurtis, men’s ethnic wear, and kids attire."
            action={
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#7A1C24] hover:underline underline-offset-4"
              >
                View All Collections <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />

          <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {CATEGORIES.slice(0, 8).map((cat, idx) => (
              <StaggerItem key={`${cat.slug}-${idx}`}>
                <FloatCard>
                  <Link
                    href={`/collections/${cat.slug}`}
                    className="group block bg-white border border-[#E8E2DA] overflow-hidden"
                  >
                    <div className="aspect-[4/5] bg-[#F3EFEA] overflow-hidden relative">
                      {cat.image && (
                        <img
                          src={cat.image}
                          alt={cat.label}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-[#151413] truncate">{cat.label}</h3>
                        {cat.count ? (
                          <p className="text-[11px] text-[#66625C] mt-0.5">
                            {cat.count.toLocaleString()} styles
                          </p>
                        ) : null}
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#7A1C24] shrink-0 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </FloatCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Men's Runway Spotlight */}
        <section className="bg-[#151413] text-white py-16 sm:py-20">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealMask className="lg:col-span-6 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#E5C158]">
                Interactive Men&apos;s Individual Experience
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl tracking-tight">
                Try the Look. — Runway
              </h2>
              <p className="text-sm text-[#D6D3D1] max-w-lg leading-relaxed">
                Explore six curated looks on our interactive 3D runway ring. Inspect each piece
                with numbered pins, pick your size, and build your styling shortlist in real time.
              </p>
              <div className="pt-2">
                <Link
                  href="/mens-runway"
                  className="inline-flex items-center gap-3 bg-white text-[#151413] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#E5C158] transition-colors"
                >
                  Launch Men&apos;s Runway
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealMask>

            <RevealMask delay={0.12} className="lg:col-span-6 grid grid-cols-3 gap-3">
              {getProductsByCollection('mens-wear')
                .slice(0, 3)
                .map((mp) => (
                  <Link
                    key={mp.id}
                    href="/mens-runway"
                    className="bg-white text-[#151413] aspect-[3/4] overflow-hidden flex flex-col group"
                  >
                    <div className="flex-1 overflow-hidden bg-[#F5F2ED]">
                      {mp.image && (
                        <img
                          src={mp.image}
                          alt={mp.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="p-2.5 border-t border-[#E8E2DA]">
                      <p className="text-[11px] font-medium truncate">{mp.title}</p>
                      <p className="text-[10px] text-[#7A1C24] font-semibold mt-0.5">
                        {formatPrice(mp.price)}
                      </p>
                    </div>
                  </Link>
                ))}
            </RevealMask>
          </div>
        </section>

        {/* Featured Products */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
          <SectionHeader
            eyebrow="Fresh From The Loom"
            title="Featured Creations"
            subtitle="Direct selections from our Samudrika, Parampara, Vasundhara, Women's, and Men's collections."
          />

          <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 12).map((product, idx) => {
              const wishlisted = wishlist.includes(product.id);
              return (
                <StaggerItem key={`${product.id}-${idx}`}>
                  <FloatCard className="bg-white border border-[#E8E2DA] flex flex-col h-full group">
                    <div className="relative aspect-[4/5] bg-[#F3EFEA] overflow-hidden">
                      <Link href={`/product/${product.id}`} className="block w-full h-full">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label="Toggle wishlist"
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#151413] hover:text-[#7A1C24] shadow-sm"
                      >
                        <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#7A1C24] text-[#7A1C24]' : ''}`} />
                      </button>
                    </div>

                    <div className="p-4 flex flex-col flex-grow justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#66625C]">
                          {product.category}
                        </p>
                        <Link
                          href={`/product/${product.id}`}
                          className="text-sm font-medium text-[#151413] hover:text-[#7A1C24] line-clamp-2 mt-1 block"
                        >
                          {product.title}
                        </Link>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#F3EFEA]">
                        <span className="text-sm font-semibold text-[#151413]">
                          {formatPrice(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24] hover:underline underline-offset-4"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    </div>
                  </FloatCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </main>

      <Footer />
    </div>
  );
}
