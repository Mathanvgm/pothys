'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useStore } from '@/context/StoreContext';
import { getDetailedProduct, getAllProducts, DetailedProduct } from '@/data/catalog';
import { completeTheLook, recordView } from '@/lib/ai/recommend';
import { AIProductCard } from '@/components/ai/AIProductCard';
import { ProductCard } from '@/components/new-arrivals/ProductCard';
import {
  Heart,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Clock,
  ChevronRight,
  Maximize2,
  X,
  Share2,
  ChevronDown,
  Info,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductDetailViewProps {
  id: string;
  initialProduct?: DetailedProduct;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ id, initialProduct }) => {
  const router = useRouter();
  const { addToCart, handleAddToCartWithAuth, isWishlisted, toggleWishlist, formatPrice, cart, openCartDrawer, realtimeStock } = useStore();

  const [product, setProduct] = useState<DetailedProduct | null>(
    () => initialProduct || getDetailedProduct(id) || null
  );

  // Live stock evaluation for product detail
  const liveInfo = product ? (realtimeStock[product.id] || (product as any).sku ? realtimeStock[(product as any).sku] : null) : null;
  const currentStock = liveInfo ? liveInfo.newStock : (product && typeof (product as any).stock === 'number' ? (product as any).stock : 10);
  const isSoldOut = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock <= 3;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  // Accordion open states
  const [openAccordions, setOpenAccordions] = useState<{ [key: string]: boolean }>({
    specs: true,
    silkMark: false,
    shipping: false,
    care: false,
  });

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    if (!id) return;
    const item = getDetailedProduct(id);
    if (item) {
      setProduct(item);
      setSelectedImageIndex(0);
      recordView(item.id);
    }
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1A1A1A] font-sans antialiased">
        <Header />
        <main className="flex-grow pt-36 pb-20 px-4 max-w-4xl mx-auto flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#4A0A14]/10 flex items-center justify-center text-[#4A0A14] mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-[#1E1B18] mb-2 uppercase tracking-wide">
            Saree Not Found
          </h1>
          <p className="text-sm text-[#736B63] max-w-md mb-6">
            The requested handloom silk drape may have found its proud owner or is temporarily reserved.
          </p>
          <Link
            href="/collections"
            className="px-6 py-3 rounded-xl bg-[#4A0A14] text-white text-xs font-heading font-bold uppercase tracking-widest hover:bg-[#600C1A] transition-colors shadow-md"
          >
            Explore All Collections
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const liked = isWishlisted(product.id);
  const cartItem = cart.find((item) => item?.product?.id === product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    handleAddToCartWithAuth(product, quantity, router);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 600);
  };

  const handleBuyNow = () => {
    handleAddToCartWithAuth(product, quantity, router);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Namaste Snehalayaa Silks, I am inquiring about "${product.title}" (SKU: ${product.sku}, Price: ${product.price}). Is this authentic silk drape ready to ship from your Chennai Flagship? Link: ${typeof window !== 'undefined' ? window.location.href : ''}`
  );

  const lookRecommendations = completeTheLook(product.id, 3);
  const relatedSarees = getAllProducts()
    .filter((p) => p.id !== product.id && (p.category === product.category || p.badge === product.badge))
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1A1A1A] font-sans antialiased">
      <Header />

      <main className="flex-grow pt-24 sm:pt-28 lg:pt-32 pb-24">
        {/* ========================================================
            1. BREADCRUMBS NAVIGATION
            ======================================================== */}
        <div className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 py-3 text-[11px] font-heading font-medium tracking-wider uppercase text-[#7A7268] flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-[#4A0A14] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-[#A89F91]" />
          <Link href="/collections" className="hover:text-[#4A0A14] transition-colors">
            Sarees
          </Link>
          <ChevronRight className="w-3 h-3 text-[#A89F91]" />
          <span className="text-[#4A0A14] font-semibold">{product.eyebrow}</span>
          <ChevronRight className="w-3 h-3 text-[#A89F91]" />
          <span className="text-[#1E1B18] font-bold truncate max-w-[200px] sm:max-w-md">
            {product.title}
          </span>
        </div>

        {/* ========================================================
            2. TWO-COLUMN PRODUCT HERO SECTION (SHOPIFY PDP STYLE)
            ======================================================== */}
        <div className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 mt-2 sm:mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* ==========================================
              LEFT COLUMN: MULTI-ANGLE LUXURY GALLERY (7 cols)
              ========================================== */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4 lg:gap-5 sticky lg:top-28">
            {/* Thumbnail Navigation Strip */}
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[620px] pb-2 md:pb-0 scrollbar-none shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-16 h-20 sm:w-20 sm:h-24 md:w-22 md:h-28 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-[#4A0A14] shadow-md scale-102 ring-2 ring-[#C9A227]/40'
                      : 'border-[#E2D8C6] hover:border-[#8A6A1F] opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`View saree angle ${idx + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.title} angle ${idx + 1}`}
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                  {selectedImageIndex === idx && (
                    <div className="absolute inset-0 bg-[#4A0A14]/5 pointer-events-none" />
                  )}
                </button>
              ))}
            </div>

            {/* Featured Main Showcase Image */}
            <div className="relative flex-1 aspect-[4/5] sm:aspect-[5/6] bg-[#F5EFE3] rounded-3xl overflow-hidden border border-[#E5DDD0] shadow-xl group select-none">
              <img
                src={product.images[selectedImageIndex] || product.image}
                alt={product.title}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 cursor-zoom-in"
                onClick={() => setLightboxOpen(true)}
              />

              {/* Hallmark Badges Floating in Top-Left */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
                <span className="px-3.5 py-1 rounded-full text-[9.5px] font-heading font-bold tracking-[0.16em] uppercase shadow-md bg-[#4A0A14] text-[#E5C769] border border-[#C9A227]/40 backdrop-blur-md">
                  {product.badge}
                </span>
                <span className="px-3 py-0.5 rounded-full text-[8.5px] font-heading font-bold tracking-wider uppercase shadow-xs bg-white/95 text-[#4A0A14] border border-[#D5CEC4] backdrop-blur-md">
                  {product.tag}
                </span>
              </div>

              {/* Top-Right Action Suite (Share & Zoom) */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1E1B18] shadow-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                  title="Share product link"
                  aria-label="Share saree"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1E1B18] shadow-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                  title="Zoom full resolution"
                  aria-label="Zoom image"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Floating Bottom Zoom Hint */}
              <div
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-4 right-4 z-10 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-heading uppercase tracking-wider flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg"
              >
                <Maximize2 className="w-3 h-3 text-[#E5C769]" />
                <span>Click to Expand</span>
              </div>

              {/* Copied Link Toast Alert */}
              <AnimatePresence>
                {copiedLink && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-4 left-4 z-20 bg-[#1F3D2B] text-white px-3.5 py-1.5 rounded-full text-xs font-heading font-semibold shadow-lg flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Link copied to clipboard!</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ==========================================
              RIGHT COLUMN: SHOPIFY PRODUCT DETAILS & PURCHASE (5 cols)
              ========================================== */}
          <div className="lg:col-span-5 flex flex-col justify-start gap-5">
            {/* 1. Header: Eyebrow, Title & Rating */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[12px] font-medium text-[#B89746]">
                  {product.eyebrow}
                </span>
                <span className="text-[11px] font-sans font-medium text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Silk Mark Certified</span>
                </span>
              </div>

              {/* Product Title: Lora, 26-32px, weight 400-500 */}
              <h1 className="font-heading font-normal sm:font-medium text-[26px] sm:text-[32px] text-[#242220] mt-2 leading-[1.2] tracking-tight">
                {product.title}
              </h1>

              {/* SKU & Origin Line */}
              <div className="flex items-center gap-3 mt-2 text-xs font-sans text-[#59524B] flex-wrap">
                <span>SKU: <strong className="text-[#242220] font-medium">{product.sku}</strong></span>
                <span>•</span>
                <span>Loom: <strong className="text-[#242220] font-medium">{product.specifications.origin}</strong></span>
                <span>•</span>
                <span className="text-[#681A28] font-medium">100% Genuine Handloom</span>
              </div>
            </div>

            {/* 2. Pricing & Dispatch Urgency */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F5EFE6] border border-[#EDE4D6] shadow-xs">
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-sans font-semibold text-2xl sm:text-[28px] text-[#242220] tracking-tight">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm font-sans line-through text-[#8C8479]">
                      {product.originalPrice}
                    </span>
                  )}
                  {product.discount && (
                    <span className="px-2 py-0.5 rounded bg-[#681A28] text-[#FAF5EC] text-[10px] font-sans font-medium">
                      {product.discount}
                    </span>
                  )}
                </div>

                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-sans font-medium border border-emerald-200">
                  Ready to ship
                </span>
              </div>

              <p className="text-[12px] text-[#59524B] mt-1.5 font-sans">
                MRP inclusive of all taxes. Free insured air shipping across India.
              </p>

              <div className="mt-3.5 pt-3.5 border-t border-[#EDE4D6] flex items-center gap-2 text-xs font-sans font-medium text-[#681A28]">
                <Clock className="w-4 h-4 text-[#B89746] shrink-0" />
                <span>
                  Dispatches within <strong>24–48 hours</strong> from T. Nagar Flagship Store, Chennai.
                </span>
              </div>
            </div>

            {/* 3. Saree Story Summary: Source Sans 3, 14-15px, line-height 1.6 */}
            <div className="text-[14px] sm:text-[15px] text-[#59524B] leading-[1.65] border-b border-[#EDE4D6] pb-4 font-sans">
              <p>{product.fullDescription}</p>
            </div>

            {/* 4. Quantity Stepper & Primary Purchase CTAs */}
            <div className="flex flex-col gap-3">
              {/* Live Stock Indicator Pill */}
              <div className="flex items-center gap-2">
                {isSoldOut ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                    Sold Out
                  </span>
                ) : isLowStock ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 animate-pulse">
                    Only {currentStock} left in stock
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-800">
                    In Stock · Ready to Dispatch
                  </span>
                )}
              </div>

              {/* Quantity Selector */}
              {!isSoldOut && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-sans font-semibold text-[#242220]">
                    Quantity:
                  </span>
                  <div className="flex items-center bg-white border border-[#EDE4D6] rounded-xl px-2 py-1 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#681A28] hover:bg-[#F5EFE6] transition-colors disabled:opacity-30 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-sans font-semibold text-sm text-[#242220]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                      disabled={quantity >= currentStock}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#681A28] hover:bg-[#F5EFE6] transition-colors cursor-pointer disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Link
                    href={`/try-with-ai?productId=${encodeURIComponent(product.id)}&image=${selectedImageIndex}`}
                    onClick={() => {
                      try {
                        sessionStorage.setItem(
                          'snehalayaa:try-with-ai',
                          JSON.stringify({
                            id: product.id,
                            title: product.title,
                            images: product.images?.length ? product.images : [product.image],
                          })
                        );
                      } catch {
                        // Ignore storage errors
                      }
                    }}
                    className="flex-1 min-w-[140px] h-[42px] px-4 rounded-xl border border-[#B89746] bg-[#FAF5EC] hover:bg-[#681A28] text-[#681A28] hover:text-[#FAF5EC] hover:border-[#681A28] font-sans text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer active:scale-[0.98]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#B89746]" />
                    <span>Try with AI</span>
                  </Link>

                  {inCartQty > 0 && (
                    <span className="w-full text-xs font-sans text-[#B89746]">
                      ({inCartQty} already in your bag)
                    </span>
                  )}
                </div>
              )}

              {/* Action Buttons Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mt-1">
                {isSoldOut ? (
                  <button
                    type="button"
                    disabled
                    className="sm:col-span-12 py-3.5 px-6 rounded-xl font-sans text-[14px] font-bold bg-[#EFE8DC] text-[#8C8479] cursor-not-allowed text-center select-none"
                  >
                    Out of Stock · Artisan Weaving New Batch
                  </button>
                ) : (
                  <>
                    {/* Add to Bag Button: Source Sans 3, 13-14px, weight 600 */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`sm:col-span-8 py-3.5 px-6 rounded-xl font-sans text-[13px] sm:text-[14px] font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.98] ${
                        justAdded
                          ? 'bg-[#1F3D2B] text-white'
                          : 'bg-[#681A28] hover:bg-[#541420] text-[#FAF5EC] hover:shadow-lg'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Added to bag</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4 text-[#CDB167]" />
                          <span>Add to bag</span>
                        </>
                      )}
                    </button>

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className={`sm:col-span-4 py-3.5 px-4 rounded-xl font-sans text-[13px] font-semibold border transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                        liked
                          ? 'bg-[#F5EFE6] border-[#681A28] text-[#681A28]'
                          : 'bg-white border-[#EDE4D6] hover:border-[#681A28] text-[#242220]'
                      }`}
                      aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          liked ? 'fill-[#681A28] text-[#681A28]' : 'text-[#59524B]'
                        }`}
                      />
                      <span>{liked ? 'Saved' : 'Wishlist'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Buy It Now (Instant Direct Checkout) */}
              {!isSoldOut && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-6 rounded-xl font-sans text-[13px] sm:text-[14px] font-semibold bg-[#B89746] hover:bg-[#A38338] text-[#242220] shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Sparkles className="w-4 h-4 text-[#541420]" />
                  <span>Buy it now · Express checkout</span>
                </button>
              )}

              {/* Direct WhatsApp Concierge Button */}
              <a
                href={`https://wa.me/918925932202?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] font-sans text-[13px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Inquire with master draper on WhatsApp</span>
              </a>
            </div>

            {/* 5. Trust Guarantee Strip */}
            <div className="grid grid-cols-3 gap-2 py-3 px-4 rounded-xl bg-white border border-[#EDE4D6] shadow-2xs text-center font-sans">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[#B89746]" />
                <span className="text-[11px] font-semibold text-[#242220]">Free Insured Shipping</span>
                <span className="text-[10px] text-[#59524B]">Across India & Worldwide</span>
              </div>
              <div className="flex flex-col items-center gap-1 border-x border-[#EDE4D6] px-1">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span className="text-[11px] font-semibold text-[#242220]">100% Pure Silk Mark</span>
                <span className="text-[10px] text-[#59524B]">Govt Certified Handloom</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-[#B89746]" />
                <span className="text-[11px] font-semibold text-[#242220]">Easy Exchange</span>
                <span className="text-[10px] text-[#59524B]">7-Day Inspection Assurance</span>
              </div>
            </div>

            {/* 6. Shopify Collapsible Accordions */}
            <div className="divide-y divide-[#EAE3D6] border-y border-[#EAE3D6] mt-2">
              {/* Accordion 1: Handloom Specifications */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('specs')}
                  className="w-full py-4 flex items-center justify-between font-heading font-bold text-xs uppercase tracking-wider text-[#1E1B18] hover:text-[#4A0A14] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#8A6A1F]" />
                    <span>Loom & Fabric Specifications</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordions.specs ? 'rotate-180 text-[#4A0A14]' : 'text-[#7A7268]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openAccordions.specs && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pb-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-xl border border-[#EAE3D6]">
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Weave Technique</span>
                          <strong className="text-[#1E1B18]">{product.specifications.weave}</strong>
                        </div>
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Fabric Composition</span>
                          <strong className="text-[#1E1B18]">{product.specifications.fabric}</strong>
                        </div>
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Zari Type</span>
                          <strong className="text-[#1E1B18]">{product.specifications.zari}</strong>
                        </div>
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Saree Length</span>
                          <strong className="text-[#1E1B18]">{product.specifications.sareeLength}</strong>
                        </div>
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Blouse Piece</span>
                          <strong className="text-[#1E1B18]">{product.specifications.blousePiece}</strong>
                        </div>
                        <div>
                          <span className="text-[#8C8479] font-heading uppercase text-[10px] block">Weaving Guild</span>
                          <strong className="text-[#1E1B18]">{product.specifications.origin}</strong>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Accordion 2: Silk Mark Certification */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('silkMark')}
                  className="w-full py-4 flex items-center justify-between font-heading font-bold text-xs uppercase tracking-wider text-[#1E1B18] hover:text-[#4A0A14] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Silk Mark Organisation of India Guarantee</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordions.silkMark ? 'rotate-180 text-[#4A0A14]' : 'text-[#7A7268]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openAccordions.silkMark && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pb-4 text-xs text-[#4A443E] leading-relaxed space-y-2 bg-white p-4 rounded-xl border border-[#EAE3D6]"
                    >
                      <p>
                        This saree bears the official <strong>Silk Mark Organisation of India</strong> hologram tag with a unique verification serial number, guaranteeing 100% natural, pure mulberry silk.
                      </p>
                      <p>
                        Every piece undergoes rigorous warp and weft purity tests to ensure zero adulteration or synthetic blending.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Accordion 3: Shipping & Delivery */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('shipping')}
                  className="w-full py-4 flex items-center justify-between font-heading font-bold text-xs uppercase tracking-wider text-[#1E1B18] hover:text-[#4A0A14] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#8A6A1F]" />
                    <span>Shipping, Delivery & Packaging</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordions.shipping ? 'rotate-180 text-[#4A0A14]' : 'text-[#7A7268]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openAccordions.shipping && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pb-4 text-xs text-[#4A443E] leading-relaxed space-y-2 bg-white p-4 rounded-xl border border-[#EAE3D6]"
                    >
                      <ul className="list-disc pl-5 space-y-1">
                        <li><strong>Domestic Delivery:</strong> 2 to 4 business days via Blue Dart Air Express.</li>
                        <li><strong>International Shipping:</strong> 4 to 7 business days via DHL Express Air.</li>
                        <li><strong>Signature Packaging:</strong> Dispatched in Snehalayaa’s custom velvet-lined bridal preservation box with moisture-proof casing.</li>
                        <li><strong>Transit Insurance:</strong> 100% insured against loss or transit damage.</li>
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Accordion 4: Saree Care */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('care')}
                  className="w-full py-4 flex items-center justify-between font-heading font-bold text-xs uppercase tracking-wider text-[#1E1B18] hover:text-[#4A0A14] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#8A6A1F]" />
                    <span>Silk Care & Storage Instructions</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordions.care ? 'rotate-180 text-[#4A0A14]' : 'text-[#7A7268]'
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openAccordions.care && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pb-4 text-xs text-[#4A443E] leading-relaxed space-y-2 bg-white p-4 rounded-xl border border-[#EAE3D6]"
                    >
                      <p>{product.specifications.care}</p>
                      <p className="text-[#7A7268]">
                        Tip: Never hang heavy pure zari sarees on metal hangers. Fold gently along natural lines and unfold every few months in shade to maintain drape suppleness.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================
            3. AI STYLE ADVISOR: COMPLETE THE LOOK
            ======================================================== */}
        {lookRecommendations.length > 0 && (
          <section className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 mt-20 pt-12 border-t border-[#EAE3D6]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="font-heading uppercase text-[10px] tracking-[0.25em] font-bold text-[#8A6A1F]">
                  Curated Ensemble Pairing
                </span>
                <h2 className="font-heading font-bold text-2xl text-[#1E1B18] mt-1">
                  Complete The Look with AI Studio
                </h2>
              </div>
              <Link
                href="/ai-studio"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4A0A14] text-[#E5C769] text-xs font-heading font-bold uppercase tracking-wider hover:bg-[#600C1A] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open AI Studio</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {lookRecommendations.map((acc) => (
                <AIProductCard key={acc.product.id} item={acc} compact />
              ))}
            </div>
          </section>
        )}

        {/* ========================================================
            4. RELATED HANDLOOM MASTERPIECES
            ======================================================== */}
        {relatedSarees.length > 0 && (
          <section className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 mt-20 pt-12 border-t border-[#EAE3D6]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="font-heading uppercase text-[10px] tracking-[0.25em] font-bold text-[#8A6A1F]">
                  From The Same Weaving Guild
                </span>
                <h2 className="font-heading font-bold text-2xl text-[#1E1B18] mt-1">
                  You May Also Admire
                </h2>
              </div>
              <Link
                href="/collections"
                className="text-xs font-heading font-bold uppercase tracking-wider text-[#4A0A14] hover:text-[#8A6A1F] transition-colors flex items-center gap-1"
              >
                <span>View Full Catalog</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedSarees.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ========================================================
          5. FULLSCREEN LIGHTBOX IMAGE MODAL
          ======================================================== */}
      <AnimatePresence>
        {lightboxOpen && (
          <div className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-50"
              aria-label="Close fullscreen view"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
              <img
                src={product.images[selectedImageIndex] || product.image}
                alt={product.title}
                className="max-h-[82vh] w-auto object-contain rounded-2xl shadow-2xl"
              />
              <div className="mt-4 flex items-center gap-2">
                {product.images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                      selectedImageIndex === idx
                        ? 'bg-[#E5C769] scale-125'
                        : 'bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Go to image ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};
