'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useStore, CURRENCY_CONFIGS, type CurrencyCode } from '@/context/StoreContext';
import { ChevronDown, Check, Globe } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface CurrencySelectorProps {
  variant?: 'pill' | 'header' | 'footer';
  className?: string;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  variant = 'pill',
  className = '',
}) => {
  const { currency, setCurrency, currentCurrencyConfig } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currencies = Object.values(CURRENCY_CONFIGS);

  if (variant === 'header') {
    return (
      <div className={`relative inline-block ${className}`} ref={containerRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label="Select shopping currency"
          className="flex items-center gap-1.5 hover:text-gold transition-colors cursor-pointer font-medium text-[11px]"
        >
          <span className="text-gold font-bold">{currentCurrencyConfig.symbol}</span>
          <span>{currency} ({currentCurrencyConfig.symbol})</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-[#E7DDCA] p-2 z-50 text-charcoal font-body"
            >
              <div className="px-2.5 py-1.5 border-b border-gray-100 flex items-center gap-1.5 text-[10px] font-heading font-bold uppercase tracking-wider text-[#8A6A1F]">
                <Globe className="w-3 h-3" />
                <span>Select Currency</span>
              </div>
              <div className="py-1 space-y-0.5 max-h-60 overflow-y-auto">
                {currencies.map((c) => {
                  const isSelected = c.code === currency;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCurrency(c.code as CurrencyCode);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FAF7F0] font-bold text-[#4A0A14]'
                          : 'hover:bg-gray-50 text-[#1A1A1A]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 text-center font-semibold text-gold">{c.symbol}</span>
                        <span>{c.code} ({c.label.split(' ')[0]})</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#4A0A14] stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Pill variant (as seen on the Hero banner control bar)
  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Change currency"
        className="flex items-center bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#E5E0D8] text-xs text-[#1A1A1A] font-body shadow-sm hover:bg-white transition-all cursor-pointer select-none"
      >
        <span className="text-[#C9A227] font-bold mr-1.5">{currentCurrencyConfig.symbol}</span>
        <span className="font-medium mr-1.5">{currency} ({currentCurrencyConfig.symbol})</span>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 bottom-full mb-2 w-56 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-[#E7DDCA] p-2 z-50 text-charcoal font-body"
          >
            <div className="px-2.5 py-1.5 border-b border-gray-100 flex items-center justify-between text-[10px] font-heading font-bold uppercase tracking-wider text-[#8A6A1F]">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3 h-3" />
                <span>Currency &amp; Pricing</span>
              </span>
              <span className="text-[9px] text-gray-400 font-normal">Base: INR</span>
            </div>

            <div className="py-1 space-y-0.5 max-h-64 overflow-y-auto">
              {currencies.map((c) => {
                const isSelected = c.code === currency;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCurrency(c.code as CurrencyCode);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAF7F0] font-bold text-[#4A0A14]'
                        : 'hover:bg-gray-50 text-[#1A1A1A]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 text-center font-bold text-gold">{c.symbol}</span>
                      <div className="flex flex-col">
                        <span>{c.label}</span>
                        {c.code !== 'INR' && (
                          <span className="text-[9px] text-gray-400">
                            1 INR ≈ {c.rate} {c.code}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#4A0A14] stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-1 pt-1.5 border-t border-gray-100 text-[10px] text-gray-400 text-center italic">
              Prices auto-convert in real-time
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
