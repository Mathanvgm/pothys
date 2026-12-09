'use client';
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  Sparkles,
  MessageCircle,
  RefreshCw,
  LayoutGrid,
  Grid3X3,
  Columns2,
  X,
  Check,
  ShoppingBag,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { ProductCard } from '@/components/new-arrivals/ProductCard';
import { useStore } from '@/context/StoreContext';
import type { NewArrivalProduct } from '@/data/content';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const COMING_SOON_LOTTIE = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 90,
  w: 240,
  h: 240,
  nm: 'DressesComingSoon',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'OuterRing',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [360] }] },
        p: { a: 0, k: [120, 120, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [160, 160] },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0.48, 0.11, 0.14, 1] },
          o: { a: 0, k: 90 },
          w: { a: 0, k: 6 },
          d: [{ n: 'd', nm: 'dash', v: { a: 0, k: 18 } }, { n: 'g', nm: 'gap', v: { a: 0, k: 12 } }],
        },
      ],
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'InnerGold',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [360] }, { t: 90, s: [0] }] },
        p: { a: 0, k: [120, 120, 0] },
        s: { a: 1, k: [{ t: 0, s: [92, 92, 100] }, { t: 45, s: [106, 106, 100] }, { t: 90, s: [92, 92, 100] }] },
      },
      shapes: [
        {
          ty: 'sr',
          sy: 1,
          pt: { a: 0, k: 6 },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 0 },
          ir: { a: 0, k: 28 },
          or: { a: 0, k: 48 },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [0.89, 0.75, 0.34, 1] },
          o: { a: 0, k: 95 },
        },
      ],
    },
  ],
};

export interface CollectionProductsViewProps {
  collectionTitle: string;
  categoryLabel: string;
  categorySlug: string;
  subtitle: string;
  description: string;
  heroImage: string;
  tag?: string;
  products: NewArrivalProduct[];
}

function parsePrice(priceStr: string): number {
  const digits = priceStr.replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

const COLOR_PALETTES = [
  { id: 'ALL', label: 'All Hues', colorClass: 'bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500' },
  { id: 'red', label: 'Crimson & Vermilion', colorClass: 'bg-[#8B0000]', keywords: ['red', 'crimson', 'vermilion', 'maroon', 'sindoor'] },
  { id: 'green', label: 'Emerald & Bottle Green', colorClass: 'bg-[#004B23]', keywords: ['green', 'emerald', 'bottle', 'peacock green'] },
  { id: 'blue', label: 'Royal & Navy Blue', colorClass: 'bg-[#0B3C5D]', keywords: ['blue', 'navy', 'royal', 'indigo'] },
  { id: 'gold', label: 'Mustard & Beaten Gold', colorClass: 'bg-[#C9A227]', keywords: ['gold', 'mustard', 'yellow', 'zari'] },
  { id: 'pink', label: 'Rani & Fuchsia Magenta', colorClass: 'bg-[#A00040]', keywords: ['pink', 'magenta', 'fuchsia', 'rani'] },
  { id: 'purple', label: 'Royal Violet & Aubergine', colorClass: 'bg-[#38184C]', keywords: ['purple', 'violet', 'lavender', 'aubergine'] },
  { id: 'pastel', label: 'Pastel Tissue & Twilight', colorClass: 'bg-[#D6C7B2]', keywords: ['pastel', 'tissue', 'silver', 'periwinkle'] },
];

export const CollectionProductsView: React.FC<CollectionProductsViewProps> = ({
  collectionTitle,
  categoryLabel,
  categorySlug,
  subtitle,
  description,
  heroImage,
  tag,
  products,
}) => {
  const router = useRouter();
  const { addToCart, handleAddToCartWithAuth, formatPrice } = useStore();

  // View Layout Modes: '2' (Magazine Editorial), '3' (Runway), '4' (Boutique Grid)
  const [viewMode, setViewMode] = useState<'2' | '3' | '4'>('4');
  
  // Filters
  const [priceFilter, setPriceFilter] = useState<'ALL' | 'UNDER_25K' | '25K_50K' | '50K_75K' | 'ABOVE_75K'>('ALL');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');
  const [selectedZari, setSelectedZari] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'FEATURED' | 'PRICE_ASC' | 'PRICE_DESC'>('FEATURED');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState<NewArrivalProduct | null>(null);
  const [justAddedQuick, setJustAddedQuick] = useState(false);

  // Sync sticky filter bar top offset with Header auto-hide behavior
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      if (y <= 45) {
        setIsHeaderHidden(false);
      } else if (y > lastScrollY && y - lastScrollY > 8) {
        setIsHeaderHidden(true);
      } else if (y < lastScrollY && lastScrollY - y > 8) {
        setIsHeaderHidden(false);
      }
      lastScrollY = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when drawer or modal is open
  useEffect(() => {
    if (isFilterDrawerOpen || quickViewProduct) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterDrawerOpen, quickViewProduct]);

  // Derived filtered & sorted products
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Price filter
    if (priceFilter === 'UNDER_25K') {
      list = list.filter((p) => parsePrice(p.price) < 25000);
    } else if (priceFilter === '25K_50K') {
      list = list.filter((p) => {
        const val = parsePrice(p.price);
        return val >= 25000 && val <= 50000;
      });
    } else if (priceFilter === '50K_75K') {
      list = list.filter((p) => {
        const val = parsePrice(p.price);
        return val > 50000 && val <= 75000;
      });
    } else if (priceFilter === 'ABOVE_75K') {
      list = list.filter((p) => parsePrice(p.price) > 75000);
    }

    // Color filter
    if (selectedColor !== 'ALL') {
      const palette = COLOR_PALETTES.find((c) => c.id === selectedColor);
      if (palette?.keywords) {
        list = list.filter((p) => {
          const corpus = `${p.title} ${p.eyebrow} ${p.description}`.toLowerCase();
          return palette.keywords!.some((k) => corpus.includes(k));
        });
      }
    }

    // Zari filter
    if (selectedZari !== 'ALL') {
      list = list.filter((p) => {
        const corpus = `${p.title} ${p.eyebrow} ${p.description} ${p.tag}`.toLowerCase();
        return corpus.includes(selectedZari.toLowerCase());
      });
    }

    // Sort
    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    }

    return list;
  }, [products, priceFilter, selectedColor, selectedZari, sortBy]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (priceFilter !== 'ALL') count++;
    if (selectedColor !== 'ALL') count++;
    if (selectedZari !== 'ALL') count++;
    return count;
  }, [priceFilter, selectedColor, selectedZari]);

  const handleResetFilters = () => {
    setPriceFilter('ALL');
    setSelectedColor('ALL');
    setSelectedZari('ALL');
    setSortBy('FEATURED');
  };

  const handleQuickAdd = (product: NewArrivalProduct) => {
    handleAddToCartWithAuth(product, 1, router);
    setJustAddedQuick(true);
    setTimeout(() => setJustAddedQuick(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1E1B18] font-body selection:bg-[#4A0A14] selection:text-[#FAF7F0]">
      {/* ========================================================
          1. ULTRA-LUXURY EDITORIAL HERO BANNER
          ======================================================== */}
      <section className="relative overflow-hidden bg-[#0A0807] text-white pt-28 pb-16 sm:pb-24 border-b border-[#2C241E]">
        {/* Ambient Silk Vignette Background */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt={collectionTitle}
            className="w-full h-full object-cover object-center brightness-45 contrast-110 scale-102"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0807] via-[#0A0807]/75 to-[#0A0807]/85" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.85)_100%)]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Trail & Waterfall Return Anchor */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[10px] sm:text-xs font-heading uppercase tracking-widest text-[#BDB2A3]">
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-[#C9A227] font-bold">/</span>
              <Link
                href={`/collections?category=${categorySlug}`}
                className="hover:text-white transition-colors text-[#E5C769]"
              >
                {categoryLabel}
              </Link>
              <span className="text-[#C9A227] font-bold">/</span>
              <span className="text-white font-bold">{collectionTitle}</span>
            </nav>

            {/* Back to Waterfall View Button */}
            <Link
              href={`/collections?category=${categorySlug}`}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-heading font-bold uppercase tracking-wider text-white transition-all duration-200 cursor-pointer backdrop-blur-md hover:scale-105"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#E5C769]" />
              <span>Back to Waterfall Submenus</span>
            </Link>
          </div>

          {/* Hallmark Badges System */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-[11px] font-sans font-medium text-[#CDB167] px-3 py-0.5 rounded-full bg-black/60 border border-[#B89746]/40 shadow-xs">
              {categoryLabel}
            </span>
            {tag && (
              <span className="text-[11px] font-sans font-medium text-[#FAF5EC] px-3 py-0.5 rounded-full bg-[#681A28] border border-[#B89746]/30 shadow-xs">
                {tag}
              </span>
            )}
            <span className="text-[11px] font-sans font-medium text-emerald-300 px-3 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 shadow-xs flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Silk Mark Certified</span>
            </span>
          </div>

          {/* Grand Collection Headline: Lora, 32-44px, weight 400-500 */}
          <h1 className="font-heading text-[28px] sm:text-[38px] lg:text-[44px] font-normal sm:font-medium tracking-tight text-[#FAF8F5] max-w-4xl leading-[1.18]">
            {collectionTitle}
          </h1>

          {/* Subtitle */}
          <p className="font-sans text-[15px] sm:text-[17px] text-[#EDE4D6] mt-2.5 max-w-2xl leading-relaxed">
            {subtitle}
          </p>

          {/* Description */}
          <p className="font-sans text-[13px] sm:text-[14px] text-[#FAF5EC]/75 mt-2 max-w-2xl leading-[1.65]">
            {description}
          </p>

          {/* Luxury Atelier Hallmark Assurances */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 mt-8 pt-6 border-t border-white/15 text-white/90">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#B89746]/15 border border-[#B89746]/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#CDB167]" />
              </div>
              <span className="font-sans text-[12px] font-medium">
                100% Pure Mulberry Silk
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#B89746]/15 border border-[#B89746]/30 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#CDB167]" />
              </div>
              <span className="font-sans text-[12px] font-medium">
                Insured Express Shipping
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#B89746]/15 border border-[#B89746]/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#CDB167]" />
              </div>
              <span className="font-sans text-[12px] font-medium">
                Certified Pure Zari
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#B89746]/15 border border-[#B89746]/30 flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-[#CDB167]" />
              </div>
              <span className="font-sans text-[12px] font-medium">
                Video Consultation Available
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. STICKY SMART CONTROL BAR (Filters, Views & Sorters)
          ======================================================== */}
      <section
        className={`sticky z-30 bg-[#FDFBF7] border-b border-[#E8E0D2] shadow-sm py-3.5 transition-[top] duration-300 ease-in-out ${
          isHeaderHidden ? 'top-0' : 'top-[96px] sm:top-[104px]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {/* Top Row: Filter Trigger, View Switcher & Sorter */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Filter Drawer Trigger Button */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#D8CEBC] hover:border-[#4A0A14] text-[#1E1B18] hover:text-[#4A0A14] font-heading text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#4A0A14]" />
                <span>FILTER CREATIONS</span>
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#4A0A14] text-white text-[10px] flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-heading uppercase tracking-wider text-[#8A6A1F] hover:text-[#4A0A14] underline underline-offset-4 font-bold cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Center/Right: Product Count, View Mode Switcher, and Sort */}
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline font-serif italic text-xs text-[#736B63]">
                Displaying <strong className="text-[#1E1B18] font-sans font-bold">{filteredProducts.length}</strong> of{' '}
                {products.length} drapes
              </span>

              {/* View Layout Toggle (2-col, 3-col, 4-col) */}
              <div className="hidden md:flex items-center bg-white border border-[#D8CEBC] rounded-xl p-1 gap-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewMode('2')}
                  title="Editorial 2-Column Mode"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === '2' ? 'bg-[#4A0A14] text-white' : 'text-[#736B63] hover:text-[#1E1B18]'
                  }`}
                >
                  <Columns2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3')}
                  title="Runway 3-Column Mode"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === '3' ? 'bg-[#4A0A14] text-white' : 'text-[#736B63] hover:text-[#1E1B18]'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('4')}
                  title="Boutique 4-Column Mode"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === '4' ? 'bg-[#4A0A14] text-white' : 'text-[#736B63] hover:text-[#1E1B18]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white border border-[#D8CEBC] rounded-xl px-3 py-2 text-xs font-heading font-medium text-[#1E1B18] focus:outline-hidden focus:ring-1 focus:ring-[#4A0A14] cursor-pointer shadow-2xs"
                >
                  <option value="FEATURED">Curated Masterpieces</option>
                  <option value="PRICE_DESC">Price: High to Low (Heirlooms)</option>
                  <option value="PRICE_ASC">Price: Low to High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bottom Row: Quick Price Pills + Color Swatches */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFE8DC]/80">
            {/* Price Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'All Drapes' },
                { id: 'UNDER_25K', label: 'Under ₹25k' },
                { id: '25K_50K', label: '₹25k – ₹50k' },
                { id: '50K_75K', label: '₹50k – ₹75k' },
                { id: 'ABOVE_75K', label: 'Bridal Heirlooms (₹75k+)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPriceFilter(f.id as any)}
                  className={`px-3 py-1 rounded-full text-[11px] font-heading uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    priceFilter === f.id
                      ? 'bg-[#4A0A14] text-white font-bold shadow-xs'
                      : 'bg-white border border-[#D8CEBC] text-[#4A443E] hover:border-[#4A0A14] hover:text-[#4A0A14]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Quick Color Swatches */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#8A6A1F] mr-1">
                PALETTE:
              </span>
              {COLOR_PALETTES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColor(c.id)}
                  title={c.label}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer relative ${c.colorClass} ${
                    selectedColor === c.id
                      ? 'ring-2 ring-offset-2 ring-[#4A0A14] scale-110 shadow-xs'
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. FULL-PAGE SAREE SHOWCASE GRID WITH DYNAMIC COLUMNS
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {filteredProducts.length > 0 ? (
          <div
            className={`grid gap-6 sm:gap-7 transition-all duration-300 ${
              viewMode === '2'
                ? 'grid-cols-1 md:grid-cols-2'
                : viewMode === '3'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {filteredProducts.map((product, idx) => {
              // Insert an editorial magazine banner after every 8 products
              const showInterlude = idx === 7 && filteredProducts.length > 8;

              return (
                <React.Fragment key={product.id}>
                  <ProductCard
                    product={product}
                    index={idx}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />

                  {/* Editorial Interlude Banner */}
                  {showInterlude && (
                    <div
                      className={`col-span-full my-6 bg-[#0E0B09] text-white rounded-3xl p-8 sm:p-12 border border-[#C9A227]/40 shadow-xl overflow-hidden relative flex flex-col md:flex-row items-center justify-between gap-6`}
                    >
                      <div className="space-y-2 max-w-2xl relative z-10">
                        <span className="text-[10px] font-heading font-bold uppercase tracking-[0.28em] text-[#C9A227] block">
                          AUTHENTIC PIT LOOM CRAFTSMANSHIP
                        </span>
                        <h3 className="font-serif italic text-2xl sm:text-4xl text-white font-medium">
                          &ldquo;Every silk thread is interlocked by hand to outlive generations.&rdquo;
                        </h3>
                        <p className="font-body text-xs sm:text-sm text-[#D8CFBF]">
                          Certified by the Govt. of India Silk Mark Board with 100% natural mulberry silk guarantee and tested gold zari hallmarks.
                        </p>
                      </div>

                      <div className="relative z-10 shrink-0">
                        <a
                          href={`https://wa.me/918925932202?text=${encodeURIComponent(
                            'Namaste Snehalayaa Silks, I would like to schedule a private video consultation to view your bridal handlooms.'
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C9A227] hover:bg-[#E5C769] text-black font-heading text-xs font-bold uppercase tracking-wider shadow-lg hover:scale-105 transition-all"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>BOOK VIP VIDEO CALL</span>
                        </a>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        ) : products.length === 0 ? (
          /* Dresses Coming Soon LottieFiles State when collection has 0 products */
          <div className="text-center py-16 px-6 bg-white rounded-3xl border border-[#E7DDCA] max-w-xl mx-auto shadow-sm">
            <div className="w-44 h-44 mx-auto">
              <DotLottieReact
                data={COMING_SOON_LOTTIE}
                loop
                autoplay
              />
            </div>
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-[#FAF4EC] text-[#7A1C24] text-[10px] font-semibold uppercase tracking-[0.2em]">
              New Looms In Progress
            </span>
            <h3 className="font-serif italic text-3xl sm:text-4xl text-[#1E1B18] mt-3">
              Dresses Coming Soon
            </h3>
            <p className="text-sm text-[#66625C] mt-2 max-w-md mx-auto">
              Our master weavers are curating fresh pieces for {collectionTitle}. Check back soon or explore our other signature collections.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/collections/samudrika-pattu"
                className="px-6 py-3 rounded-full bg-[#5C0A14] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#151413] transition-colors"
              >
                Explore Samudrika Pattu
              </Link>
              <Link
                href="/collections"
                className="px-6 py-3 rounded-full border border-[#D8CFC2] text-[#151413] text-xs font-semibold uppercase tracking-[0.16em] hover:border-[#5C0A14] transition-colors"
              >
                All Collections
              </Link>
            </div>
          </div>
        ) : (
          /* Empty State when filters yield no matches */
          <div className="text-center py-24 bg-white rounded-3xl border border-[#E7DDCA] p-8 max-w-xl mx-auto shadow-xs">
            <RefreshCw className="w-10 h-10 text-[#C9A227] mx-auto mb-4" />
            <h3 className="font-serif italic text-3xl text-[#1E1B18]">
              No drapes match these active filters
            </h3>
            <p className="text-xs text-[#736B63] mt-2 mb-6">
              Adjust your price or color selection to view more heirloom silk sarees in this collection.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-8 py-3 rounded-full bg-[#4A0A14] hover:bg-[#600C1A] text-white font-heading text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* ========================================================
            4. VIP T. NAGAR CHENNAI BOUTIQUE CONCIERGE BANNER
            ======================================================== */}
        <div className="mt-20 bg-gradient-to-r from-[#171310] via-[#221A15] to-[#171310] text-white rounded-3xl p-8 sm:p-14 border border-[#C9A227]/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="space-y-3 text-center md:text-left relative z-10">
            <span className="text-[10px] font-heading font-bold uppercase tracking-[0.26em] text-[#C9A227] block">
              SNEHALAYAA BESPOKE CONCIERGE
            </span>
            <h3 className="font-serif italic text-3xl sm:text-4xl text-white font-medium">
              Seeking personalized bridal drape styling?
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#D8CFBF] max-w-xl leading-relaxed">
              Connect directly with our master drapers at our flagship boutique at <strong>No. 23, Venkatanarayana Road, T. Nagar, Chennai</strong> for high-definition live WhatsApp video calls.
            </p>
          </div>

          <div className="relative z-10 shrink-0 flex flex-col sm:flex-row items-center gap-3">
            <a
              href={`https://wa.me/918925932202?text=${encodeURIComponent(
                `Namaste Snehalayaa Silks, I am viewing the ${collectionTitle} collection on your website and would like personalized assistance with video drape styling.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-black font-heading text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <MessageCircle className="w-4.5 h-4.5" />
              <span>WHATSAPP VIDEO CALL</span>
            </a>

            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-heading text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>VISIT BOUTIQUE</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. SLIDE-OUT FACETED FILTER DRAWER
          ======================================================== */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <div className="fixed inset-0 z-[99999] flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
            />

            {/* Drawer Body */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-full max-w-md bg-[#FFFDF9] border-l border-[#D8CEBC] h-full overflow-y-auto flex flex-col z-10 shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="sticky top-0 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8E0D2] px-6 py-5 flex items-center justify-between z-20">
                <div className="flex items-center gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 text-[#4A0A14]" />
                  <h3 className="font-serif italic text-2xl text-[#1E1B18] font-medium">
                    Filter Drapes
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="w-9 h-9 rounded-full border border-[#D8CEBC] flex items-center justify-center text-[#736B63] hover:text-[#1E1B18] hover:border-[#4A0A14] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-6 space-y-7 flex-grow">
                {/* 1. Price Filter */}
                <div>
                  <label className="text-[11px] font-heading uppercase tracking-[0.16em] text-[#4A0A14] font-bold block mb-3">
                    PRICE RANGE (INR)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'ALL', label: 'All Prices' },
                      { id: 'UNDER_25K', label: 'Under ₹25,000' },
                      { id: '25K_50K', label: '₹25,000 – ₹50,000' },
                      { id: '50K_75K', label: '₹50,000 – ₹75,000' },
                      { id: 'ABOVE_75K', label: 'Above ₹75,000' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPriceFilter(p.id as any)}
                        className={`py-2 px-3 rounded-xl text-xs font-heading uppercase tracking-wider text-left transition-all ${
                          priceFilter === p.id
                            ? 'bg-[#4A0A14] text-white font-bold shadow-xs'
                            : 'bg-white border border-[#D8CEBC] text-[#4A443E] hover:border-[#4A0A14]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Color Palette */}
                <div>
                  <label className="text-[11px] font-heading uppercase tracking-[0.16em] text-[#4A0A14] font-bold block mb-3">
                    COLOR PALETTE
                  </label>
                  <div className="space-y-2">
                    {COLOR_PALETTES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedColor(c.id)}
                        className={`w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-heading uppercase tracking-wider transition-all ${
                          selectedColor === c.id
                            ? 'bg-[#F5EFE6] border border-[#4A0A14] text-[#4A0A14] font-bold'
                            : 'bg-white border border-[#D8CEBC] text-[#4A443E] hover:border-[#4A0A14]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-4 h-4 rounded-full ${c.colorClass} border border-black/10`} />
                          <span>{c.label}</span>
                        </div>
                        {selectedColor === c.id && <Check className="w-3.5 h-3.5 text-[#4A0A14]" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Zari Purity Hallmark */}
                <div>
                  <label className="text-[11px] font-heading uppercase tracking-[0.16em] text-[#4A0A14] font-bold block mb-3">
                    ZARI TYPE & WEAVE PURITY
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'ALL', label: 'All Zari' },
                      { id: 'gold', label: '24K Tested Gold Zari' },
                      { id: 'silver', label: 'Pure Silver Zari' },
                      { id: 'korvai', label: 'Petni Korvai Weave' },
                      { id: 'brocade', label: 'Brocade Jaal' },
                      { id: 'butta', label: 'Traditional Buttas' },
                    ].map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => setSelectedZari(z.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-heading uppercase tracking-wider text-left transition-all ${
                          selectedZari === z.id
                            ? 'bg-[#4A0A14] text-white font-bold shadow-xs'
                            : 'bg-white border border-[#D8CEBC] text-[#4A443E] hover:border-[#4A0A14]'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="sticky bottom-0 bg-[#FFFDF9] border-t border-[#E8E0D2] p-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex-1 py-3 px-4 rounded-xl border border-[#D8CEBC] text-[#4A443E] font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#F5EFE6] transition-colors"
                >
                  Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#4A0A14] hover:bg-[#600C1A] text-white font-heading text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
                >
                  Apply Filters ({filteredProducts.length})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================
          6. INTERACTIVE QUICK VIEW SPOTLIGHT MODAL
          ======================================================== */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 select-none">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#E7DFD0] z-10 flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 border border-[#D8CEBC] flex items-center justify-center text-[#1E1B18] hover:bg-[#4A0A14] hover:text-white transition-colors z-20 cursor-pointer shadow-xs"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Saree Image Side */}
              <div className="relative md:w-1/2 aspect-[4/5] md:aspect-auto bg-[#F7F3EB] overflow-hidden">
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                  <span className="px-3 py-1 rounded-full text-[9px] font-heading font-bold tracking-wider uppercase bg-[#4A0A14] text-[#E5C769] border border-[#C9A227]/40 shadow-xs">
                    {quickViewProduct.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[9px] font-heading font-semibold tracking-wider text-[#3D0A12] border border-[#D5CEC4] shadow-xs">
                    {quickViewProduct.tag}
                  </span>
                </div>
              </div>

              {/* Saree Details & Checkout Side */}
              <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-heading uppercase tracking-widest text-[#8A6A1F] font-bold">
                    <span>{quickViewProduct.eyebrow}</span>
                    <span>•</span>
                    <span className="text-emerald-700">SILK MARK CERTIFIED</span>
                  </div>

                  <h3 className="font-serif italic text-2xl sm:text-3xl text-[#1E1B18] font-medium mt-2 leading-snug">
                    {quickViewProduct.title}
                  </h3>

                  <div className="mt-4 pb-4 border-b border-[#EFE8DC]">
                    <div className="font-serif font-bold text-3xl text-[#1E1B18]">
                      {formatPrice(quickViewProduct.price)}
                    </div>
                  </div>

                  {/* Description & Specifications */}
                  <p className="text-xs sm:text-sm text-[#5C554D] mt-4 leading-relaxed font-body">
                    {quickViewProduct.description}
                  </p>

                  <div className="mt-6 space-y-2.5 bg-[#FAF7F0] p-4 rounded-2xl border border-[#E7DFD0] text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#8A8176] font-heading uppercase text-[10px]">Silk Purity</span>
                      <span className="font-bold text-[#1E1B18]">100% Genuine Mulberry Silk</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#8A8176] font-heading uppercase text-[10px]">Zari Specification</span>
                      <span className="font-bold text-[#1E1B18]">Tested Pure Gold/Silver Zari</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#8A8176] font-heading uppercase text-[10px]">Saree Length</span>
                      <span className="font-bold text-[#1E1B18]">6.2 Meters (Includes Blouse)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#8A8176] font-heading uppercase text-[10px]">Finishing Service</span>
                      <span className="font-bold text-emerald-700">Pre-stitched Fall & Pico Included</span>
                    </div>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="mt-8 space-y-3 pt-4 border-t border-[#EFE8DC]">
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(quickViewProduct)}
                    className={`w-full py-3.5 px-6 rounded-xl font-heading text-xs font-bold tracking-[0.18em] uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                      justAddedQuick
                        ? 'bg-[#1F3D2B] text-white'
                        : 'bg-[#4A0A14] hover:bg-[#600C1A] text-white hover:shadow-lg'
                    }`}
                  >
                    {justAddedQuick ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>ADDED TO LUXURY BAG</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-[#E5C769]" />
                        <span>ADD TO SHOPPING BAG</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://wa.me/918925932202?text=${encodeURIComponent(
                      `Namaste Snehalayaa Silks, I am viewing "${quickViewProduct.title}" (${quickViewProduct.price}) and would like to inspect the saree on a live WhatsApp video call.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-6 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-black font-heading text-xs font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>INQUIRE ON LIVE WHATSAPP</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
