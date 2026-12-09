'use client';
import React from 'react';
import { Award, Sparkles, Video } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export const TrustIconsRow: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  const trustItems = [
    {
      icon: Award,
      title: '100% Certified Silk',
      description:
        'Each saree bears the Silk Mark of India authority tag, guaranteeing pure, untainted mulberry raw silk threads.',
    },
    {
      icon: Sparkles,
      title: 'Ancestral Pit Loom Craft',
      description:
        'Woven by 3rd generation master artisans from Kanchipuram and Pochampally, spending 12 to 24 days per creation.',
    },
    {
      icon: Video,
      title: 'Live Drape Video Call',
      description:
        'Connect directly with our boutique drape specialists in Chennai for high-definition live weave showcases before you acquire.',
    },
  ];

  return (
    <section className="py-16 bg-[#FAF7F0] border-t border-[#E5E0D8]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {trustItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.5,
                  delay: shouldReduceMotion ? 0 : idx * 0.15,
                  ease: 'easeOut',
                }}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/60 border border-[#E7DDCA]/60 shadow-2xs hover:shadow-md transition-shadow duration-300"
              >
                {/* Circular Icon Circle */}
                <div className="w-12 h-12 rounded-full bg-[#FAF7F0] border border-gold/40 flex items-center justify-center text-gold mb-4 shadow-2xs">
                  <Icon className="w-6 h-6 stroke-[1.75]" />
                </div>

                {/* Bold Serif Heading */}
                <h3 className="font-serif text-lg text-[#1A1A1A] font-semibold mb-2">
                  {item.title}
                </h3>

                {/* Short Description */}
                <p className="text-xs sm:text-sm text-[#5C554D] font-body leading-relaxed max-w-xs">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
