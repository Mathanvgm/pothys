import { EnrichedProduct, getEnrichedCatalog, Occasion } from './attributes';

const VIEWED_KEY = 'snehalayaa_viewed_ids';

/** Similarity between two products: colour, fabric, occasion overlap and price closeness. */
export const similarity = (a: EnrichedProduct, b: EnrichedProduct): number => {
  if (a.product.id === b.product.id) return -1;
  let s = 0;
  if (a.colors.some((c) => b.colors.includes(c))) s += 2;
  if (a.fabric === b.fabric) s += 2;
  s += a.occasions.filter((o) => b.occasions.includes(o)).length * 0.5;
  if (a.priceNum && b.priceNum) {
    const ratio = Math.min(a.priceNum, b.priceNum) / Math.max(a.priceNum, b.priceNum);
    s += ratio * 1.5;
  }
  if (a.product.category === b.product.category && a.product.category !== 'ALL') s += 1;
  return s;
};

/** "More like this" — content-based filtering. */
export const similarProducts = (productId: string, count = 4): EnrichedProduct[] => {
  const catalog = getEnrichedCatalog();
  const base = catalog.find((e) => e.product.id === productId);
  if (!base) return [];
  return catalog
    .map((e) => ({ e, s: similarity(base, e) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .slice(0, count)
    .map((x) => x.e);
};

/** "Complete the look" for a product: complementary pieces in a different colour family. */
export const completeTheLook = (productId: string, count = 3): EnrichedProduct[] => {
  const catalog = getEnrichedCatalog();
  const base = catalog.find((e) => e.product.id === productId);
  if (!base) return [];
  return catalog
    .filter((e) => e.product.id !== productId)
    .map((e) => {
      const sameOccasion = e.occasions.filter((o) => base.occasions.includes(o)).length;
      const differentColour = !e.colors.some((c) => base.colors.includes(c));
      const priceFit = e.priceNum && base.priceNum ? Math.min(e.priceNum, base.priceNum) / Math.max(e.priceNum, base.priceNum) : 0;
      return { e, s: sameOccasion * 0.6 + (differentColour ? 1.5 : 0) + priceFit };
    })
    .sort((x, y) => y.s - x.s)
    .slice(0, count)
    .map((x) => x.e);
};

export const recordView = (productId: string) => {
  try {
    const raw = localStorage.getItem(VIEWED_KEY);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...ids.filter((i) => i !== productId)].slice(0, 12);
    localStorage.setItem(VIEWED_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
};

export const getViewedIds = (): string[] => {
  try {
    const raw = localStorage.getItem(VIEWED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const FESTIVE_OCCASIONS: Occasion[] = ['festival', 'wedding', 'temple'];

/** Cold-start list: festival-relevant, well-priced hero pieces. */
export const trendingProducts = (count = 8): EnrichedProduct[] => {
  return getEnrichedCatalog()
    .map((e) => ({
      e,
      s:
        e.occasions.filter((o) => FESTIVE_OCCASIONS.includes(o)).length * 1.2 +
        (e.product.category !== 'ALL' ? 1 : 0) +
        (e.colors.length ? 0.5 : 0) +
        Math.min(e.priceNum / 20000, 1.5),
    }))
    .sort((x, y) => y.s - x.s)
    .slice(0, count)
    .map((x) => x.e);
};

export interface PersonalizedResult {
  products: EnrichedProduct[];
  reason: string;
  personalised: boolean;
}

/**
 * Personalised picks from the visitor's own signals (recently viewed, wishlist, bag).
 * New visitors fall back to festival-relevant trending pieces.
 */
export const personalizedProducts = (signalIds: string[], count = 8): PersonalizedResult => {
  const catalog = getEnrichedCatalog();
  const seeds = signalIds.map((id) => catalog.find((e) => e.product.id === id)).filter((e): e is EnrichedProduct => !!e);

  if (!seeds.length) {
    return { products: trendingProducts(count), reason: 'Trending this festive season', personalised: false };
  }

  const owned = new Set(seeds.map((s) => s.product.id));
  const scored = catalog
    .filter((e) => !owned.has(e.product.id))
    .map((e) => {
      // Recent signals count for more than older ones.
      const s = seeds.reduce((sum, seed, i) => sum + similarity(seed, e) * (1 - i * 0.08), 0);
      return { e, s };
    })
    .sort((x, y) => y.s - x.s)
    .slice(0, count)
    .map((x) => x.e);

  return { products: scored, reason: 'Based on what you have viewed and saved', personalised: true };
};
