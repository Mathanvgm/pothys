'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Globe, Truck, ChevronRight, Sparkles } from 'lucide-react';
import { CurrencySelector } from './CurrencySelector';

const ANNOUNCEMENTS = [
  {
    icon: Truck,
    text: 'Free insured shipping across India on orders above ₹5,000',
    cta: 'Shop new arrivals',
    href: '/collections/new-arrival',
  },
  {
    icon: Globe,
    text: 'Worldwide express delivery to USA, UK, Singapore, UAE & 40+ countries',
    cta: 'Explore weaves',
    href: '/collections?category=kanjivaram',
  },
  {
    icon: ShieldCheck,
    text: 'Silk Mark certified — 100% pure silk handwoven on traditional pit looms',
    cta: 'Our heritage',
    href: '/#brand-story',
  },
];

export const AnnouncementBar: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const current = ANNOUNCEMENTS[currentIndex];
  const Icon = current.icon;

  return (
    <div className="bg-[#541420] text-[#FAF5EC] border-b border-[#B89746]/25 py-2 px-3 sm:px-6 lg:px-8 text-xs font-sans select-none relative z-40">
      <div className="max-w-[1536px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Virtual Stylist Button in Discount Banner */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/ai-studio"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#B89746]/20 hover:bg-[#B89746]/35 text-[#F5EFE6] text-[11px] sm:text-[12px] font-sans font-medium transition-all duration-200 border border-[#B89746]/40 hover:border-[#B89746]/75 shadow-xs group cursor-pointer"
            title="Snehalayaa Virtual Stylist: Visual Search & AI Drape Advisor"
          >
            <Sparkles className="w-3 h-3 text-[#E5C769] group-hover:rotate-12 transition-transform duration-200" />
            <span>Virtual Stylist</span>
            <span className="hidden sm:inline-block text-[9.5px] uppercase font-semibold tracking-wider px-1.5 py-0.2 rounded bg-[#E5C769]/20 text-[#FFF8E7] ml-0.5">
              AI Studio
            </span>
          </Link>
        </div>

        {/* Center: Rotating Promotion Ticker */}
        <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden h-5 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="flex items-center gap-2 text-center max-w-full px-2"
            >
              <Icon className="w-3.5 h-3.5 text-[#CDB167] shrink-0 hidden md:block" />
              <span className="text-[12px] sm:text-[13px] text-[#FAF5EC] font-normal tracking-normal truncate">
                {current.text}
              </span>
              <a
                href={current.href}
                className="hidden lg:inline-flex items-center gap-0.5 text-[#CDB167] hover:text-white text-[12px] font-medium underline underline-offset-2 ml-1 shrink-0 transition-colors"
              >
                <span>{current.cta}</span>
                <ChevronRight className="w-3 h-3" />
              </a>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Currency Selector & Store Assistance */}
        <div className="flex items-center gap-2 sm:gap-3 text-[#FAF5EC]/85 text-[12px] shrink-0">
          <CurrencySelector variant="header" />
          <span className="text-white/20 hidden md:inline">|</span>
          <a
            href="/#contact"
            className="hover:text-[#CDB167] transition-colors hidden md:inline font-normal text-[12px] whitespace-nowrap"
          >
            Chennai Flagship Boutique
          </a>
        </div>
      </div>
    </div>
  );
};
