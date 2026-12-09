'use client';
import React from 'react';
import { useStore } from '@/context/StoreContext';
import { Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const PRICE_TIERS = [
  { id: 'under-25k', label: 'Under ₹25,000', rawValue: 'under-25k', filterTag: 'Under ₹25k', subtext: 'Soft Silk & Festive' },
  { id: '25k-50k', label: '₹25,000 – ₹50,000', rawValue: '25k-50k', filterTag: '₹25k–₹50k', subtext: 'Traditional Korvai' },
  { id: '50k-75k', label: '₹50,000 – ₹75,000', rawValue: '50k-75k', filterTag: '₹50k–₹75k', subtext: 'Pure Gold Zari' },
  { id: 'above-75k', label: 'Above ₹75,000', rawValue: 'above-75k', filterTag: 'Above ₹75k', subtext: 'Bridal Masterpieces' },
];

export const PriceFilterStrip: React.FC = () => {
  const { formatPrice } = useStore();

  const getPriceLabel = (tier: (typeof PRICE_TIERS)[0]) => {
    if (tier.id === 'under-25k') return `Under ${formatPrice(25000)}`;
    if (tier.id === '25k-50k') return `${formatPrice(25000)} – ${formatPrice(50000)}`;
    if (tier.id === '50k-75k') return `${formatPrice(50000)} – ${formatPrice(75000)}`;
    if (tier.id === 'above-75k') return `Above ${formatPrice(75000)}`;
    return tier.label;
  };

  return (
    <div className="w-full bg-[#F3EDE0]/60 border-y border-[#E5E0D8] py-4 px-4 sm:px-6 lg:px-8 select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Strip Header */}
        <div className="flex items-center gap-2 text-center md:text-left">
          <Tag className="w-4 h-4 text-[#B89746] shrink-0" />
          <div>
            <span className="font-sans text-[12px] font-semibold text-[#681A28] block">
              Shop by price range
            </span>
            <span className="font-sans text-xs text-[#59524B] hidden sm:block">
              Explore handloom sarees curated for every occasion
            </span>
          </div>
        </div>

        {/* Horizontal Chip Buttons */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3 justify-center">
          {PRICE_TIERS.map((tier, idx) => (
            <motion.a
              key={tier.id}
              href={`/collections/new-arrivals?price=${tier.rawValue}`}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="group px-4 py-1.5 rounded-full bg-white border border-[#EDE4D6] hover:border-[#681A28] hover:bg-[#FAF8F5] shadow-2xs transition-all duration-200 flex flex-col items-center sm:items-start cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-sans text-[13px] font-medium text-[#242220] group-hover:text-[#681A28]">
                <span>{getPriceLabel(tier)}</span>
                <span className="text-[11px] text-[#B89746] group-hover:translate-x-0.5 transition-transform">→</span>
              </div>
              <span className="text-[10px] font-sans text-[#8A6A1F] hidden sm:block">
                {tier.subtext}
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
};
