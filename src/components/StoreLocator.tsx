'use client';
import React from 'react';
import { MapPin, Phone, Clock, Navigation, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import emeraldSareePortrait from '@/assets/images/community/emerald-saree-portrait.jpg';
import hero1 from '@/assets/images/hero/hero-1.jpg';

export const STORES = [
  {
    id: 'store-1',
    name: 'T. Nagar Flagship Boutique',
    city: 'Chennai, Tamil Nadu',
    address: '42, Usman Road, Panagal Park, T. Nagar, Chennai — 600017',
    phone: '+91 98400 12345',
    hours: 'Mon – Sun: 10:00 AM – 9:00 PM',
    mapsQuery: 'Snehalayaa Silks Usman Road T Nagar Chennai',
    image: emeraldSareePortrait.src,
  },
  {
    id: 'store-2',
    name: 'Kanchipuram Heritage Loom House',
    city: 'Kanchipuram, Tamil Nadu',
    address: '18, Gandhi Road, Near Ekambareswarar Temple, Kanchipuram — 631501',
    phone: '+91 98400 67890',
    hours: 'Mon – Sat: 9:30 AM – 8:30 PM',
    mapsQuery: 'Gandhi Road Kanchipuram Silk Saree Boutique',
    image: hero1.src,
  },
];

export const StoreLocator: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="boutique-locations" className="py-16 sm:py-22 bg-[#F3EDE0]/50 border-b border-[#E7DDCA]/70 select-none scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 border-b border-[#E5E0D8]/80 pb-5 gap-4"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-sans font-medium text-[#B89746] tracking-wide mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B89746]" />
              <span>Experience in person</span>
            </div>
            {/* Heading */}
            <motion.h2
              className="font-heading text-3xl sm:text-4xl text-[#242220] font-normal leading-tight"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              Our flagship boutiques
            </motion.h2>
            <p className="font-sans text-[14px] text-[#59524B] mt-1.5 leading-relaxed">
              Visit our bridal suites for personalized drape consultations and custom fall/pico tailoring.
            </p>
          </div>

          <a
            href="/#contact"
            className="font-sans text-[13px] font-semibold text-[#681A28] hover:text-[#541420] flex items-center gap-1.5 group transition-colors relative py-1"
          >
            <span>Book appointment</span>
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </a>
        </motion.div>

        {/* Store Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {STORES.map((store, idx) => (
            <motion.div
              key={store.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={shouldReduceMotion ? {} : {
                y: -6,
                boxShadow: '0 24px 48px rgba(74, 10, 20, 0.12)',
                transition: { duration: 0.35 },
              }}
              className="bg-white rounded-3xl border border-[#E7DDCA] overflow-hidden shadow-sm grid grid-cols-1 sm:grid-cols-12"
            >
              {/* Image — with hover zoom */}
              <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto bg-[#FAF7F0] overflow-hidden group">
                <img
                  src={store.image}
                  alt={store.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                {/* Gold shimmer on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>

              {/* Information */}
              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-4">
                <div>
                  <span className="font-sans text-[11px] font-medium text-[#B89746] block">
                    {store.city}
                  </span>
                  <h3 className="font-heading font-normal text-xl text-[#242220] mt-1 leading-snug">
                    {store.name}
                  </h3>

                  <div className="mt-3.5 space-y-2 text-[13px] font-sans text-[#59524B]">
                    {[
                      { Icon: MapPin, text: store.address, multiline: true },
                      { Icon: Phone, text: store.phone },
                      { Icon: Clock, text: store.hours },
                    ].map(({ Icon, text, multiline }, i) => (
                      <motion.div
                        key={i}
                        className="flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: false, amount: 0.15 }}
                        transition={{ delay: 0.3 + idx * 0.15 + i * 0.07, duration: 0.5 }}
                      >
                        <Icon className="w-3.5 h-3.5 text-[#681A28] shrink-0 mt-0.5" />
                        <span className={multiline ? 'leading-relaxed' : ''}>{text}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E0D8]/60">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.mapsQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF8F5] text-[#681A28] hover:bg-[#681A28] hover:text-white transition-colors text-[13px] font-sans font-semibold border border-[#D5CEC4]"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get directions</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
