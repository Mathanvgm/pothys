'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Camera, Gem, MessageCircle, Shirt, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AIProductCard } from './AIProductCard';
import { OPEN_ASSISTANT_EVENT } from './AIAssistant';
import { getViewedIds, personalizedProducts, PersonalizedResult } from '@/lib/ai/recommend';

const FEATURES = [
  { icon: <MessageCircle className="h-5 w-5" />, title: 'AI Fashion Assistant', text: 'Describe what you need in plain words — occasion, colour, budget — and chat your way to the right saree.', cta: 'Start chatting', action: 'chat' as const },
  { icon: <Camera className="h-5 w-5" />, title: 'Visual Search', text: 'Upload a photo of any saree and find the closest matches in our collection.', cta: 'Search by photo', href: '/ai-studio#visual' },
  { icon: <Shirt className="h-5 w-5" />, title: 'Style Advisor', text: 'Get blouse, jewellery, footwear and hairstyle suggestions — with the reasoning.', cta: 'Get styled', href: '/ai-studio#style' },
  { icon: <Gem className="h-5 w-5" />, title: 'Bridal Journey', text: 'Plan every saree for the whole wedding, within budget and on a timeline.', cta: 'Plan my wedding', href: '/ai-studio#bridal' },
];

export const AIHomeSection: React.FC = () => {
  const { wishlist, cart } = useStore();
  const [result, setResult] = useState<PersonalizedResult | null>(null);

  // Signals: bag first, then wishlist, then recently viewed. Computed after mount (needs localStorage).
  useEffect(() => {
    const ids = [
      ...cart.map((c) => c?.product?.id).filter((id): id is string => Boolean(id)),
      ...wishlist,
      ...getViewedIds(),
    ];
    const unique = ids.filter((id, i) => ids.indexOf(id) === i);
    setResult(personalizedProducts(unique, 4));
  }, [cart, wishlist]);

  return (
    <section className="relative overflow-hidden bg-[#14060b] py-16 text-white sm:py-24" aria-labelledby="ai-home-heading">
      <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-[#C9A227]/10 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-14 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
              <Sparkles className="h-3.5 w-3.5" /> Snehalayaa AI Studio
            </p>
            <h2 id="ai-home-heading" className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Your personal stylist, <span className="text-[#DFBD4F]">always on.</span>
            </h2>
          </div>
          <a href="/ai-studio" className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#DFBD4F]">
            Open AI Studio <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => {
            const inner = (
              <>
                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#C9A227]/15 text-[#DFBD4F] transition-colors group-hover:bg-[#C9A227] group-hover:text-[#14060b]">{f.icon}</span>
                <h3 className="text-base font-bold">{f.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-white/55">{f.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DFBD4F]">
                  {f.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </>
            );
            const cls = 'group flex flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-left transition-colors hover:border-[#C9A227]/50 hover:bg-white/[0.07]';
            return (
              <motion.div key={f.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }} className="flex">
                {'action' in f ? (
                  <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))} className={`${cls} w-full cursor-pointer`}>{inner}</button>
                ) : (
                  <a href={f.href} className={`${cls} w-full`}>{inner}</a>
                )}
              </motion.div>
            );
          })}
        </div>

        {result && result.products.length > 0 && (
          <div className="mt-16">
            <div className="mb-5 flex items-baseline justify-between">
              <h3 className="text-xl font-bold">Picked for you</h3>
              <span className="text-xs text-white/45">{result.reason}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {result.products.map((p) => (
                <AIProductCard key={p.product.id} item={p} dark />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
