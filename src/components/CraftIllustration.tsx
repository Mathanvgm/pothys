'use client';
import React from 'react';
import pitLoomIllustration from '@/assets/images/craft/pit-loom-illustration.jpg';

export const CraftIllustration: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 bg-[#FAF7F0] border-b border-[#E7DDCA]/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        {/* Framed Card */}
        <div className="relative p-3 sm:p-5 bg-cream-50 border border-gold/40 shadow-sm hover:shadow-md transition-shadow rounded-[2px] max-w-3xl w-full">
          {/* Inner Double Thin Border Frame with Corner Decorative Ornaments */}
          <div className="border border-gold/30 p-2 sm:p-3 relative overflow-hidden bg-[#FAF7F0] rounded-[1px]">
            {/* Corner Decorative Ornaments */}
            <div className="absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-gold pointer-events-none z-10"></div>
            <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-gold pointer-events-none z-10"></div>
            <div className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-gold pointer-events-none z-10"></div>
            <div className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-gold pointer-events-none z-10"></div>

            {/* Vintage Hand-Drawn Pit Loom Weaving Illustration */}
            <div className="w-full aspect-[16/9] overflow-hidden relative flex items-center justify-center bg-[#FDFBF7]">
              <img
                src={pitLoomIllustration.src}
                alt="Vintage pen-and-ink engraving of a South Indian master artisan weaver seated at an intricately carved wooden pit loom weaving red and gold silk"
                loading="lazy"
                className="w-full h-full object-contain filter contrast-[1.03] brightness-[1.0] transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Caption Below */}
        <p className="font-display italic text-xs sm:text-sm text-warmgray mt-6 max-w-lg tracking-wide">
          Ancestral pit loom craftsmanship preserving Dravidian textile artistry.
        </p>
      </div>
    </section>
  );
};

export default CraftIllustration;
