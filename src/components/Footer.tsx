'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Mail,
  Phone,
  Video,
  Bookmark,
  Globe,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const POPULAR_SEARCHES = [
  { label: 'Designer Saree', href: '/collections/designer-sarees' },
  { label: 'Readymade Blouse', href: '/collections/readymade-blouse' },
  { label: 'Kanchipuram Silk Sarees', href: '/collections/kanchipuram-silk-sarees' },
  { label: 'Churidar Material', href: '/collections/salwar-suits' },
  { label: 'Samudrika Pattu Sarees', href: '/collections/samudrika-pattu' },
  { label: 'Mysore Silk Sarees', href: '/collections/mysore-silk-sarees' },
  { label: 'Kerala Saree', href: '/collections/kerala-sarees' },
  { label: 'Khadi Cotton Sarees', href: '/collections/khadi-cotton' },
  { label: 'Linen Cotton Sarees', href: '/collections/linen-cotton' },
  { label: 'Kanchipuram Wedding Sarees', href: '/collections/kanchipuram-silk-sarees' },
  { label: 'Daily Use Saree', href: '/collections/cotton-sarees' },
  { label: 'Banarasi Silk Saree', href: '/collections/banarasi-silk-sarees' },
  { label: 'Ikkat Cotton Sarees', href: '/collections/ikkat-cotton-sarees' },
  { label: 'Mul Mul Cotton Sarees', href: '/collections/mul-mul-cotton' },
  { label: 'Cotton Silk Saree', href: '/collections/semi-silk-cotton-sarees' },
  { label: 'Kalamkari Cotton Sarees', href: '/collections/kalamkari-cotton' },
  { label: 'Semi Soft Silk Sarees', href: '/collections/mayuri-menpattu-soft-silk-sarees' },
  { label: 'Banaras Half Saree', href: '/collections/banaras-half-sarees' },
  { label: 'Red Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Black Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Green Silk Sarees', href: '/collections/green-kanchipuram-silk-sarees' },
  { label: 'Golden Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Pink Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Yellow Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Blue Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'Purple Silk Sarees', href: '/collections/silk-sarees' },
  { label: 'White Silk Sarees', href: '/collections/kerala-sarees' },
  { label: 'Orange Silk Sarees', href: '/collections/silk-sarees' },
];

const SOCIAL_CHANNELS = [
  { name: 'Pothys Official', icons: ['fb', 'ig', 'yt', 'x', 'pin', 'web'] },
  { name: 'Daughters of Pothys', icons: ['fb', 'ig', 'yt'] },
  { name: 'Pillars of Pothys', icons: ['fb', 'ig', 'yt'] },
  { name: 'Brides of Pothys', icons: ['ig'] },
  { name: 'Bros of Pothys', icons: ['ig'] },
];

function SocialIcon({ kind }: { kind: string }) {
  const cls = 'w-3.5 h-3.5';
  switch (kind) {
    case 'fb':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    case 'ig':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'yt':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45A2.75 2.75 0 0 0 2.42 7.19C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'pin':
      return <Bookmark className={cls} />;
    default:
      return <Globe className={cls} />;
  }
}

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-[#120C0E] text-[#EAE4DC] border-t border-white/10 overflow-hidden">
      {/* Subtle Ambient Gold Top Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[180px] rounded-full opacity-20 blur-3xl"
        style={{
          background: 'radial-gradient(circle, #E5C158 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-8">
        {/* Top Brand & Concierge Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 border-b border-white/10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                POTHYS
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] text-[10px] font-bold uppercase tracking-[0.18em]">
                <Sparkles className="w-3 h-3" />
                Est. 1923
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A89A88] max-w-md">
              The Palace of Pure Silks &amp; Traditional Attire. Handwoven heritage crafted for timeless celebrations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pages/store-locator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-white transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Find a Store Near You</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            <Link
              href="/pages/shop-via-video-call"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E5C158] hover:bg-[#F3D77E] text-[#120C0E] text-xs font-bold transition-all shadow-[0_8px_24px_rgba(229,193,88,0.2)]"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Shop by Video Call</span>
            </Link>
          </div>
        </div>

        {/* 4-Column Contemporary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 py-10">
          {/* Column 1: Social Channels */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C158]">
              Find Us On
            </h3>
            <ul className="space-y-3">
              {SOCIAL_CHANNELS.map((ch) => (
                <li
                  key={ch.name}
                  className="flex items-center justify-between gap-3 max-w-xs text-xs text-[#CFC4B4]"
                >
                  <span className="font-medium">{ch.name}</span>
                  <div className="flex items-center gap-1.5">
                    {ch.icons.map((ic) => (
                      <a
                        key={`${ch.name}-${ic}`}
                        href="https://www.pothys.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${ch.name} ${ic}`}
                        className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 text-[#EAE4DC] flex items-center justify-center hover:bg-[#E5C158] hover:text-[#120C0E] hover:border-[#E5C158] transition-all"
                      >
                        <SocialIcon kind={ic} />
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: About Us */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C158]">
              About Us
            </h3>
            <ul className="space-y-2.5 text-xs text-[#CFC4B4]">
              {[
                { label: 'Know Us', href: '/pages/about-us' },
                { label: 'Physical Gift Cards', href: '/pages/physical-gift-cards' },
                { label: 'Enquiry', href: '/pages/enquiry' },
                { label: 'Awards', href: '/pages/awards' },
                { label: 'Blogs', href: '/pages/blogs' },
                { label: 'Career', href: '/pages/career' },
                { label: 'Reviews', href: '/pages/reviews' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-[#E5C158] transition-colors inline-flex items-center gap-1 group"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Policies */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C158]">
              Our Policies
            </h3>
            <ul className="space-y-2.5 text-xs text-[#CFC4B4]">
              {[
                { label: 'FAQ', href: '/pages/faq' },
                { label: 'Shipping', href: '/pages/shipping' },
                { label: 'Safe Purchase', href: '/pages/safe-purchase' },
                { label: 'Terms & Conditions', href: '/pages/terms-and-conditions' },
                { label: 'Privacy Policy', href: '/pages/privacy-policy' },
                { label: 'Advertisements', href: '/pages/advertisements' },
                { label: 'Returns & Exchange', href: '/pages/returns-and-exchange' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-[#E5C158] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Connect & Apps */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C158]">
              Connect
            </h3>

            <div className="space-y-3 text-xs text-[#CFC4B4]">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#E5C158] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[#A89A88] text-[11px]">For Online Queries:</p>
                  <a
                    href="mailto:onlinecustomercare@pothys.com"
                    className="block font-medium text-white hover:text-[#E5C158] transition-colors"
                  >
                    onlinecustomercare@pothys.com
                  </a>
                  <p className="text-[#A89A88] text-[11px] pt-1">For Other Queries:</p>
                  <a
                    href="mailto:enquiry@pothys.com"
                    className="block font-medium text-white hover:text-[#E5C158] transition-colors"
                  >
                    enquiry@pothys.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Phone className="w-4 h-4 text-[#E5C158] shrink-0" />
                <span className="font-medium text-white">+91 8939593990 / +91 8939593996</span>
              </div>

              <div className="pt-3 space-y-2.5">
                <p className="text-[11px] font-semibold text-[#EAE4DC]">
                  Pothys is now at your fingertips. Download the Pothys app
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://play.google.com/store"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-white px-4 py-2 rounded-xl text-[10px] transition-colors"
                  >
                    <span className="text-[#A89A88]">GET IT ON</span>
                    <strong className="text-[11px] font-bold">Google Play</strong>
                  </a>
                  <a
                    href="https://www.apple.com/app-store/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-white px-4 py-2 rounded-xl text-[10px] transition-colors"
                  >
                    <span className="text-[#A89A88]">Download on the</span>
                    <strong className="text-[11px] font-bold">App Store</strong>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Popular Searches */}
        <div className="py-6 border-t border-white/10">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E5C158] mb-3">
            Popular Searches
          </h4>
          <p className="text-[11.5px] leading-relaxed text-[#A89A88]">
            {POPULAR_SEARCHES.map((item, idx) => (
              <React.Fragment key={`${item.label}-${idx}`}>
                <Link
                  href={item.href}
                  className="hover:text-[#E5C158] transition-colors"
                >
                  {item.label}
                </Link>
                {idx < POPULAR_SEARCHES.length - 1 && (
                  <span className="mx-2 text-white/20">·</span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Bottom Copyright & Trust Strip */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A89A88]">
          <p>
            Copyrights &copy; {new Date().getFullYear()} All Rights Reserved by Pothys.
          </p>
          <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.14em]">
            <span className="inline-flex items-center gap-1.5 text-[#CFC4B4]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E5C158]" />
              Silk Mark Certified
            </span>
            <span className="text-white/20">•</span>
            <span>Insured Worldwide Shipping</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
