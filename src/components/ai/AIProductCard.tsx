'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { EnrichedProduct } from '@/lib/ai/attributes';

interface Props {
  item: EnrichedProduct;
  /** e.g. "92% match" */
  badge?: string;
  dark?: boolean;
  compact?: boolean;
}

export const AIProductCard: React.FC<Props> = ({ item, badge, dark = false, compact = false }) => {
  const router = useRouter();
  const { addToCart, handleAddToCartWithAuth, formatPrice } = useStore();
  const [added, setAdded] = useState(false);
  const [broken, setBroken] = useState(false);
  const p = item.product;

  const handleAdd = () => {
    handleAddToCartWithAuth(p, 1, router);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      className={`group overflow-hidden rounded-2xl border ${
        dark ? 'border-white/10 bg-white/[0.04]' : 'border-[#E7DDCA] bg-white'
      } ${compact ? '' : 'shadow-sm hover:shadow-lg'} transition-shadow`}
    >
      <Link href={`/product/${p.id}`} className={`block relative ${compact ? 'aspect-[4/5]' : 'aspect-[3/4]'} overflow-hidden bg-[#F3EDE0]`}>
        {!broken ? (
          <img
            src={p.image}
            alt={p.title}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-[#8A8176]">Snehalayaa</div>
        )}
        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-[#14060b]/85 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#DFBD4F] backdrop-blur">
            {badge}
          </span>
        )}
      </Link>
      <div className="p-3">
        <Link href={`/product/${p.id}`} className="block group/link">
          <h4 className={`line-clamp-2 text-xs font-semibold leading-snug group-hover/link:underline ${dark ? 'text-white' : 'text-[#1E1B18]'}`}>{p.title}</h4>
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className={`text-sm font-bold ${dark ? 'text-[#DFBD4F]' : 'text-[#4A0A14]'}`}>{formatPrice(p.price)}</span>
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${p.title} to bag`}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
              added ? 'bg-emerald-600 text-white' : 'bg-[#4A0A14] text-white hover:bg-[#681320]'
            }`}
          >
            {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
