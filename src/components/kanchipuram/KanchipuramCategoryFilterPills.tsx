'use client';
import React from 'react';

interface KanchipuramCategoryFilterPillsProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

const KANCHIPURAM_CATEGORIES = [
  'ALL KANCHIPURAM',
  'KORVAI SAREES',
  'BRIDAL SILK',
  'CLASSIC PLAIN',
  'CONTRAST BORDER',
  'WEDDING SILK',
  'FESTIVAL SILK',
];

export const KanchipuramCategoryFilterPills: React.FC<KanchipuramCategoryFilterPillsProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <div className="py-8 bg-[#FAF7F0] border-b border-[#E5E0D8]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center flex-wrap gap-2.5 sm:gap-3">
          {KANCHIPURAM_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-5 sm:px-6 py-2 rounded-full text-xs font-heading font-semibold tracking-wider transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-[#4A0A14] text-cream-100 shadow-md ring-2 ring-[#4A0A14]/20 scale-[1.02]'
                    : 'bg-transparent text-[#1A1A1A] border border-[#D5CEC4] hover:border-[#4A0A14] hover:text-[#4A0A14] bg-white/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
