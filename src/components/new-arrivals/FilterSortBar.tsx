'use client';
import React, { useState, useEffect, useRef } from 'react';
import { SlidersHorizontal, ChevronDown, Check, X, RotateCcw } from 'lucide-react';
import type { NewArrivalProduct } from '../../data/content';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

export interface FilterState {
  priceRanges: string[]; // e.g. ['under-25k', '25k-50k', '50k-75k', 'above-75k']
  zariPurities: string[]; // e.g. ['PURE ZARI', 'TESTED ZARI', 'SILVER ZARI', 'ANTIQUE ZARI']
  colors: string[]; // e.g. ['Crimson', 'Gold', 'Green', 'Navy', 'Pink', 'Purple', 'Pastel']
  occasions: string[]; // e.g. ['Bridal', 'Festive', 'Temple/Traditional', 'Reception']
}

export const INITIAL_FILTER_STATE: FilterState = {
  priceRanges: [],
  zariPurities: [],
  colors: [],
  occasions: [],
};

export const PRICE_RANGE_OPTIONS = [
  { id: 'under-25k', label: 'Under ₹25,000', min: 0, max: 25000 },
  { id: '25k-50k', label: '₹25,000 – ₹50,000', min: 25000, max: 50000 },
  { id: '50k-75k', label: '₹50,000 – ₹75,000', min: 50000, max: 75000 },
  { id: 'above-75k', label: 'Above ₹75,000', min: 75000, max: Infinity },
];

export const ZARI_PURITY_OPTIONS = [
  { id: 'PURE ZARI', label: 'Tested Pure Gold Zari (Silk Mark)' },
  { id: 'TESTED ZARI', label: 'Electroplated 24K Tested Zari' },
  { id: 'SILVER ZARI', label: 'Pure Silver Zari (Velli Butta)' },
  { id: 'ANTIQUE ZARI', label: 'Antique Beaten Gold Brocade' },
];

export const COLOR_OPTIONS = [
  { id: 'Crimson', label: 'Crimson / Ruby', hex: '#8B0000' },
  { id: 'Gold', label: 'Temple Gold / Mustard', hex: '#C9A227' },
  { id: 'Green', label: 'Emerald / Bottle Green', hex: '#1E6B4C' },
  { id: 'Navy', label: 'Royal Navy / Indigo', hex: '#0D47A1' },
  { id: 'Pink', label: 'Fuchsia / Rani Pink', hex: '#C2185B' },
  { id: 'Purple', label: 'Royal Purple', hex: '#4A148C' },
  { id: 'Pastel', label: 'Pastel Periwinkle', hex: '#8E9AAF' },
];

export const OCCASION_OPTIONS = [
  { id: 'Bridal', label: 'Bridal & Muhurtham' },
  { id: 'Festive', label: 'Grand Festive & Pujas' },
  { id: 'Temple/Traditional', label: 'Temple & Heritage Rituals' },
  { id: 'Reception', label: 'Evening Reception & Soirée' },
];

interface FilterSortBarProps {
  totalCount: number;
  sortOption: string;
  onSortChange: (sort: string) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

export const FilterSortBar: React.FC<FilterSortBarProps> = ({
  totalCount,
  sortOption,
  onSortChange,
  filters,
  onFiltersChange,
}) => {
  const { formatPrice } = useStore();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getDynamicPriceLabel = (opt: (typeof PRICE_RANGE_OPTIONS)[0]) => {
    if (opt.id === 'under-25k') return `Under ${formatPrice(25000)}`;
    if (opt.id === '25k-50k') return `${formatPrice(25000)} – ${formatPrice(50000)}`;
    if (opt.id === '50k-75k') return `${formatPrice(50000)} – ${formatPrice(75000)}`;
    if (opt.id === 'above-75k') return `Above ${formatPrice(75000)}`;
    return opt.label;
  };

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const togglePriceRange = (id: string) => {
    const exists = filters.priceRanges.includes(id);
    const updated = exists
      ? filters.priceRanges.filter((r) => r !== id)
      : [...filters.priceRanges, id];
    onFiltersChange({ ...filters, priceRanges: updated });
  };

  const toggleZariPurity = (id: string) => {
    const exists = filters.zariPurities.includes(id);
    const updated = exists
      ? filters.zariPurities.filter((z) => z !== id)
      : [...filters.zariPurities, id];
    onFiltersChange({ ...filters, zariPurities: updated });
  };

  const toggleColor = (id: string) => {
    const exists = filters.colors.includes(id);
    const updated = exists
      ? filters.colors.filter((c) => c !== id)
      : [...filters.colors, id];
    onFiltersChange({ ...filters, colors: updated });
  };

  const toggleOccasion = (id: string) => {
    const exists = filters.occasions.includes(id);
    const updated = exists
      ? filters.occasions.filter((o) => o !== id)
      : [...filters.occasions, id];
    onFiltersChange({ ...filters, occasions: updated });
  };

  const clearAllFilters = () => {
    onFiltersChange(INITIAL_FILTER_STATE);
    setOpenDropdown(null);
  };

  const activeFiltersCount =
    filters.priceRanges.length +
    filters.zariPurities.length +
    filters.colors.length +
    filters.occasions.length;

  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const top = containerRef.current.getBoundingClientRect().top;
        setIsSticky(top <= 70);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className={`sticky top-[64px] sm:top-[70px] z-20 py-3 sm:py-3.5 transition-all duration-300 text-xs font-body ${
        isSticky
          ? 'bg-[#FAF7F0]/95 backdrop-blur-md shadow-md border-b border-[#D5CEC4]'
          : 'bg-[#FAF7F0] border-b border-[#E5E0D8]/80'
      }`}
      ref={containerRef}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left: Filter Buttons */}
          <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 w-full md:w-auto justify-start">
            <div className="flex items-center gap-1.5 font-heading text-[11px] font-semibold text-[#1A1A1A] uppercase tracking-wider mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold" />
              <span>FILTER BY:</span>
            </div>

            {/* 1. Price Range Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('price')}
                aria-expanded={openDropdown === 'price'}
                className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer text-[11px] sm:text-xs font-medium shadow-2xs ${
                  filters.priceRanges.length > 0
                    ? 'bg-[#4A0A14] text-cream-100 border border-[#4A0A14]'
                    : 'bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14]'
                }`}
              >
                <span>Price Range</span>
                {filters.priceRanges.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-gold text-[#4A0A14] text-[9px] font-bold flex items-center justify-center">
                    {filters.priceRanges.length}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${openDropdown === 'price' ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {openDropdown === 'price' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E7DDCA] p-3 z-30 space-y-1.5"
                  >
                    <p className="font-heading text-[10px] uppercase tracking-wider text-[#8A6A1F] font-bold px-2 py-1">
                      Filter by Price
                    </p>
                    {PRICE_RANGE_OPTIONS.map((opt) => {
                      const active = filters.priceRanges.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => togglePriceRange(opt.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            active ? 'bg-[#FAF7F0] font-semibold text-[#4A0A14]' : 'hover:bg-gray-50 text-[#1A1A1A]'
                          }`}
                        >
                          <span>{getDynamicPriceLabel(opt)}</span>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${active ? 'bg-[#4A0A14] border-[#4A0A14] text-white' : 'border-gray-300'}`}>
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 2. Zari Purity Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('zari')}
                aria-expanded={openDropdown === 'zari'}
                className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer text-[11px] sm:text-xs font-medium shadow-2xs ${
                  filters.zariPurities.length > 0
                    ? 'bg-[#4A0A14] text-cream-100 border border-[#4A0A14]'
                    : 'bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14]'
                }`}
              >
                <span>Zari Purity</span>
                {filters.zariPurities.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-gold text-[#4A0A14] text-[9px] font-bold flex items-center justify-center">
                    {filters.zariPurities.length}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${openDropdown === 'zari' ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {openDropdown === 'zari' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#E7DDCA] p-3 z-30 space-y-1.5"
                  >
                    <p className="font-heading text-[10px] uppercase tracking-wider text-[#8A6A1F] font-bold px-2 py-1">
                      Tested Zari Authenticity
                    </p>
                    {ZARI_PURITY_OPTIONS.map((opt) => {
                      const active = filters.zariPurities.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleZariPurity(opt.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            active ? 'bg-[#FAF7F0] font-semibold text-[#4A0A14]' : 'hover:bg-gray-50 text-[#1A1A1A]'
                          }`}
                        >
                          <span className="pr-2">{opt.label}</span>
                          <div className={`w-4 h-4 rounded-md border shrink-0 flex items-center justify-center ${active ? 'bg-[#4A0A14] border-[#4A0A14] text-white' : 'border-gray-300'}`}>
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3. Color Palette Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('color')}
                aria-expanded={openDropdown === 'color'}
                className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer text-[11px] sm:text-xs font-medium shadow-2xs ${
                  filters.colors.length > 0
                    ? 'bg-[#4A0A14] text-cream-100 border border-[#4A0A14]'
                    : 'bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14]'
                }`}
              >
                <span>Color Palette</span>
                {filters.colors.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-gold text-[#4A0A14] text-[9px] font-bold flex items-center justify-center">
                    {filters.colors.length}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${openDropdown === 'color' ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {openDropdown === 'color' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E7DDCA] p-3 z-30 space-y-1.5"
                  >
                    <p className="font-heading text-[10px] uppercase tracking-wider text-[#8A6A1F] font-bold px-2 py-1">
                      Traditional Silk Colors
                    </p>
                    {COLOR_OPTIONS.map((opt) => {
                      const active = filters.colors.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleColor(opt.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            active ? 'bg-[#FAF7F0] font-semibold text-[#4A0A14]' : 'hover:bg-gray-50 text-[#1A1A1A]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                              style={{ backgroundColor: opt.hex }}
                            />
                            <span>{opt.label}</span>
                          </div>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${active ? 'bg-[#4A0A14] border-[#4A0A14] text-white' : 'border-gray-300'}`}>
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. Occasion Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('occasion')}
                aria-expanded={openDropdown === 'occasion'}
                className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer text-[11px] sm:text-xs font-medium shadow-2xs ${
                  filters.occasions.length > 0
                    ? 'bg-[#4A0A14] text-cream-100 border border-[#4A0A14]'
                    : 'bg-white border border-[#D5CEC4] text-[#1A1A1A] hover:border-[#4A0A14]'
                }`}
              >
                <span>Occasion</span>
                {filters.occasions.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-gold text-[#4A0A14] text-[9px] font-bold flex items-center justify-center">
                    {filters.occasions.length}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${openDropdown === 'occasion' ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {openDropdown === 'occasion' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E7DDCA] p-3 z-30 space-y-1.5"
                  >
                    <p className="font-heading text-[10px] uppercase tracking-wider text-[#8A6A1F] font-bold px-2 py-1">
                      Ceremonial Occasion
                    </p>
                    {OCCASION_OPTIONS.map((opt) => {
                      const active = filters.occasions.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleOccasion(opt.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            active ? 'bg-[#FAF7F0] font-semibold text-[#4A0A14]' : 'hover:bg-gray-50 text-[#1A1A1A]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${active ? 'bg-[#4A0A14] border-[#4A0A14] text-white' : 'border-gray-300'}`}>
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clear All Button if active */}
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-heading font-semibold uppercase tracking-wider text-[#8E251A] hover:text-[#5C0F1C] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear All ({activeFiltersCount})</span>
              </button>
            )}
          </div>

          {/* Right: Live Count & Sort Dropdown */}
          <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto">
            <span className="font-serif italic text-sm text-[#5C554D]">
              Showing {totalCount} Masterpiece{totalCount === 1 ? '' : 's'}
            </span>

            <div className="flex items-center gap-1.5">
              <label htmlFor="sort-select" className="sr-only">Sort by</label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sortOption}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="appearance-none bg-white border border-[#D5CEC4] rounded-full pl-3.5 pr-8 py-1.5 text-[11px] sm:text-xs text-[#1A1A1A] font-medium focus:outline-none focus:border-[#4A0A14] cursor-pointer shadow-2xs"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="price-low-high">Price: Low to High</option>
                  <option value="price-high-low">Price: High to Low</option>
                  <option value="featured">Featured Masterpieces</option>
                </select>
                <ChevronDown className="w-3 h-3 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Filter Chips Row */}
        {activeFiltersCount > 0 && (
          <div className="mt-3 pt-3 border-t border-[#E5E0D8]/60 flex items-center flex-wrap gap-2">
            <span className="text-[10px] font-heading font-semibold uppercase text-gold tracking-wider">
              Active Filters:
            </span>

            {/* Price chips */}
            {filters.priceRanges.map((id) => {
              const opt = PRICE_RANGE_OPTIONS.find((o) => o.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gold/40 text-[11px] font-medium text-[#4A0A14] shadow-2xs"
                >
                  <span>{opt?.label}</span>
                  <button type="button" onClick={() => togglePriceRange(id)} className="hover:text-red-700 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}

            {/* Zari chips */}
            {filters.zariPurities.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gold/40 text-[11px] font-medium text-[#4A0A14] shadow-2xs"
              >
                <span>{id}</span>
                <button type="button" onClick={() => toggleZariPurity(id)} className="hover:text-red-700 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {/* Color chips */}
            {filters.colors.map((id) => {
              const opt = COLOR_OPTIONS.find((c) => c.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gold/40 text-[11px] font-medium text-[#4A0A14] shadow-2xs"
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt?.hex }} />
                  <span>{id}</span>
                  <button type="button" onClick={() => toggleColor(id)} className="hover:text-red-700 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}

            {/* Occasion chips */}
            {filters.occasions.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gold/40 text-[11px] font-medium text-[#4A0A14] shadow-2xs"
              >
                <span>{id}</span>
                <button type="button" onClick={() => toggleOccasion(id)} className="hover:text-red-700 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// Reusable Multi-Criteria Filter & Sort Logic Helper
// ==========================================
export const applyFilterAndSort = (
  products: NewArrivalProduct[],
  filters: FilterState,
  sortOption: string
): NewArrivalProduct[] => {
  let result = products.filter((p) => {
    const rawPrice = parseInt(p.price.replace(/[^0-9]/g, ''), 10) || 0;
    const textCorpus = `${p.title} ${p.eyebrow} ${p.description} ${p.tag} ${p.badge} ${p.category}`.toLowerCase();

    // 1. Price Range filter (OR within price ranges)
    if (filters.priceRanges.length > 0) {
      const matchesPrice = filters.priceRanges.some((rangeId) => {
        const option = PRICE_RANGE_OPTIONS.find((o) => o.id === rangeId);
        if (!option) return true;
        return rawPrice >= option.min && rawPrice < option.max;
      });
      if (!matchesPrice) return false;
    }

    // 2. Zari Purity filter (OR within zari purities)
    if (filters.zariPurities.length > 0) {
      const matchesZari = filters.zariPurities.some((zari) => {
        if (zari === 'PURE ZARI') return textCorpus.includes('pure') || textCorpus.includes('gold zari') || textCorpus.includes('silk mark');
        if (zari === 'TESTED ZARI') return textCorpus.includes('tested') || textCorpus.includes('korvai') || textCorpus.includes('zari');
        if (zari === 'SILVER ZARI') return textCorpus.includes('silver') || textCorpus.includes('periwinkle');
        if (zari === 'ANTIQUE ZARI') return textCorpus.includes('antique') || textCorpus.includes('brocade') || textCorpus.includes('kadhwa');
        return true;
      });
      if (!matchesZari) return false;
    }

    // 3. Color Palette filter (OR within colors)
    if (filters.colors.length > 0) {
      const matchesColor = filters.colors.some((color) => {
        if (color === 'Crimson') return textCorpus.includes('crimson') || textCorpus.includes('red') || textCorpus.includes('ruby');
        if (color === 'Gold') return textCorpus.includes('gold') || textCorpus.includes('yellow') || textCorpus.includes('mustard') || textCorpus.includes('thaazam');
        if (color === 'Green') return textCorpus.includes('green') || textCorpus.includes('emerald') || textCorpus.includes('bottle') || textCorpus.includes('teal');
        if (color === 'Navy') return textCorpus.includes('navy') || textCorpus.includes('blue') || textCorpus.includes('indigo');
        if (color === 'Pink') return textCorpus.includes('pink') || textCorpus.includes('fuchsia') || textCorpus.includes('magenta') || textCorpus.includes('rani');
        if (color === 'Purple') return textCorpus.includes('purple') || textCorpus.includes('vasi madi');
        if (color === 'Pastel') return textCorpus.includes('pastel') || textCorpus.includes('periwinkle') || textCorpus.includes('soft');
        return true;
      });
      if (!matchesColor) return false;
    }

    // 4. Occasion filter (OR within occasions)
    if (filters.occasions.length > 0) {
      const matchesOccasion = filters.occasions.some((occ) => {
        if (occ === 'Bridal') return p.category === 'BRIDAL' || textCorpus.includes('bridal') || textCorpus.includes('wedding') || p.badge === 'MASTERPIECE';
        if (occ === 'Festive') return textCorpus.includes('festive') || textCorpus.includes('veldhari') || textCorpus.includes('checks') || textCorpus.includes('brocade');
        if (occ === 'Temple/Traditional') return textCorpus.includes('temple') || textCorpus.includes('korvai') || textCorpus.includes('rudraksha') || textCorpus.includes('annam');
        if (occ === 'Reception') return textCorpus.includes('reception') || textCorpus.includes('soirée') || textCorpus.includes('pastel') || textCorpus.includes('silver');
        return true;
      });
      if (!matchesOccasion) return false;
    }

    return true;
  });

  // Sorting
  return result.sort((a, b) => {
    const pA = parseInt(a.price.replace(/[^0-9]/g, ''), 10) || 0;
    const pB = parseInt(b.price.replace(/[^0-9]/g, ''), 10) || 0;

    if (sortOption === 'price-low-high') return pA - pB;
    if (sortOption === 'price-high-low') return pB - pA;
    if (sortOption === 'featured') {
      const scoreA = a.badge === 'MASTERPIECE' ? 2 : a.badge === 'HERITAGE HEIRLOOMS' ? 1 : 0;
      const scoreB = b.badge === 'MASTERPIECE' ? 2 : b.badge === 'HERITAGE HEIRLOOMS' ? 1 : 0;
      return scoreB - scoreA;
    }
    return 0; // newest / default
  });
};
