'use client';
import React, { useState, useEffect } from 'react';
import { heroSlides } from '@/data/content';
import { ChevronRight, ChevronLeft, MessageCircle } from 'lucide-react';
import { CurrencySelector } from './CurrencySelector';
import hero1 from '@/assets/images/hero/hero-1.jpg';
import hero2 from '@/assets/images/hero/hero-2.jpg';
import hero3 from '@/assets/images/hero/hero-3.jpg';

const localHeroImages = [hero1, hero2, hero3];

export const Hero: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance hero carousel every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full h-[75vh] min-h-[520px] max-h-[760px] bg-[#FAF7F0] overflow-hidden select-none border-b border-[#E5E0D8]/60">
      {/* Background Slides with smooth cross-fade */}
      {heroSlides.map((s, idx) => (
        <div
          key={s.title}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={(localHeroImages[idx] as import("next/image").StaticImageData).src}
            alt={s.alt}
            className="w-full h-full object-cover object-center"
          />
        </div>
      ))}

      {/* Bottom Controls Bar */}
      <div className="absolute bottom-6 left-0 right-0 z-30 px-6 sm:px-12 flex items-center justify-between pointer-events-none">
        {/* Bottom Left: Global Currency Selector (Persists across slides) */}
        <div className="pointer-events-auto">
          <CurrencySelector variant="pill" />
        </div>

        {/* Bottom Center: Carousel Indicators & Arrows */}
        <div className="pointer-events-auto flex items-center space-x-2.5 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full border border-[#E5E0D8] shadow-sm">
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
            aria-label="Previous slide"
            className="text-[#5C554D] hover:text-[#1A1A1A] transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex space-x-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 transition-all duration-300 rounded-full ${
                  idx === currentSlide ? 'w-6 bg-[#C9A227]' : 'w-2 bg-[#5C554D]/40 hover:bg-[#5C554D]/70'
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
            aria-label="Next slide"
            className="text-[#5C554D] hover:text-[#1A1A1A] transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Placeholder spacer */}
        <div className="w-24 hidden sm:block"></div>
      </div>

      {/* Bottom Right: Floating WhatsApp / Silk Concierge with Soft Pulsing Ring */}
      <a
        href="https://wa.me/919876543210"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Silk Concierge on WhatsApp"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#20BA5A] text-white p-3.5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center group"
      >
        {/* Soft Expanding Ring Pulse */}
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 animate-ping pointer-events-none -z-10" />
        <MessageCircle className="w-6 h-6 fill-white stroke-none" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out text-xs font-semibold pl-0 group-hover:pl-2 font-body">
          Silk Concierge
        </span>
      </a>
    </section>
  );
};

export default Hero;
