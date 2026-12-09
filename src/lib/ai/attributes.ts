import { getAllProducts } from '@/data/catalog';
import type { NewArrivalProduct } from '@/data/content';

export type Occasion =
  | 'bridal'
  | 'wedding'
  | 'reception'
  | 'engagement'
  | 'mehendi'
  | 'temple'
  | 'festival'
  | 'party'
  | 'office'
  | 'casual';

export type Fabric =
  | 'kanchipuram'
  | 'paithani'
  | 'banarasi'
  | 'tissue'
  | 'tussar'
  | 'raw silk'
  | 'mangalagiri'
  | 'modal silk'
  | 'kota'
  | 'linen'
  | 'designer'
  | 'silk';

export interface EnrichedProduct {
  product: NewArrivalProduct;
  priceNum: number;
  colors: string[];
  fabric: Fabric;
  occasions: Occasion[];
  /** Approximate RGB of the first named colour, used as a fallback for visual search. */
  rgb: [number, number, number] | null;
  text: string;
}

/** Named colours with an approximate RGB, plus synonyms customers might type. */
export const COLOR_TABLE: Record<string, { rgb: [number, number, number]; aliases: string[] }> = {
  red: { rgb: [178, 28, 38], aliases: ['red', 'crimson', 'scarlet', 'sindoor'] },
  maroon: { rgb: [96, 14, 30], aliases: ['maroon', 'wine', 'burgundy', 'aubergine', 'claret'] },
  pink: { rgb: [226, 120, 160], aliases: ['pink', 'rose', 'fuchsia', 'magenta', 'rani', 'mauve', 'blush', 'onion'] },
  orange: { rgb: [226, 120, 40], aliases: ['orange', 'rust', 'saffron', 'coral', 'peach'] },
  yellow: { rgb: [232, 190, 50], aliases: ['yellow', 'mustard', 'mango', 'turmeric', 'haldi', 'lemon'] },
  gold: { rgb: [201, 162, 39], aliases: ['gold', 'golden', 'antique', 'champagne'] },
  green: { rgb: [30, 120, 70], aliases: ['green', 'emerald', 'teal', 'pista', 'mehandi', 'mint', 'olive', 'forest', 'seafoam', 'sea green', 'parrot', 'bottle'] },
  blue: { rgb: [30, 70, 160], aliases: ['blue', 'navy', 'peacock', 'ink', 'sky', 'aqua', 'royal', 'turquoise', 'cyan', 'baby blue'] },
  purple: { rgb: [100, 50, 140], aliases: ['purple', 'violet', 'lavender', 'lilac', 'plum'] },
  brown: { rgb: [110, 70, 40], aliases: ['brown', 'coffee', 'chocolate', 'khaki', 'tan'] },
  cream: { rgb: [236, 226, 204], aliases: ['cream', 'beige', 'ivory', 'off white', 'off-white', 'white'] },
  grey: { rgb: [140, 140, 145], aliases: ['grey', 'gray', 'silver', 'ash', 'charcoal'] },
  black: { rgb: [28, 26, 28], aliases: ['black'] },
};

const FABRIC_RULES: { fabric: Fabric; keys: string[] }[] = [
  { fabric: 'kanchipuram', keys: ['kanchipuram', 'kanchivaram', 'kanjivaram', 'kancheevaram', 'korvai'] },
  { fabric: 'paithani', keys: ['paithani'] },
  { fabric: 'banarasi', keys: ['banaras', 'banarasi', 'kadhwa'] },
  { fabric: 'tissue', keys: ['tissue'] },
  { fabric: 'tussar', keys: ['tussar'] },
  { fabric: 'raw silk', keys: ['raw silk'] },
  { fabric: 'mangalagiri', keys: ['mangalagiri'] },
  { fabric: 'modal silk', keys: ['modal'] },
  { fabric: 'kota', keys: ['kota'] },
  { fabric: 'linen', keys: ['linen'] },
  { fabric: 'designer', keys: ['designer'] },
];

const OCCASIONS_BY_FABRIC: Record<Fabric, Occasion[]> = {
  kanchipuram: ['bridal', 'wedding', 'temple', 'festival', 'engagement', 'reception'],
  paithani: ['bridal', 'wedding', 'festival', 'temple', 'engagement'],
  banarasi: ['bridal', 'wedding', 'reception', 'festival', 'party'],
  tissue: ['reception', 'party', 'engagement', 'festival', 'wedding'],
  tussar: ['festival', 'party', 'reception', 'mehendi', 'office'],
  'raw silk': ['festival', 'party', 'reception', 'engagement', 'mehendi'],
  mangalagiri: ['festival', 'office', 'casual', 'temple'],
  'modal silk': ['party', 'office', 'festival'],
  kota: ['office', 'casual', 'mehendi', 'festival'],
  linen: ['office', 'casual'],
  designer: ['party', 'reception', 'engagement'],
  silk: ['festival', 'wedding', 'temple', 'party'],
};

export const OCCASION_KEYWORDS: Record<Occasion, string[]> = {
  bridal: ['bridal', 'bride', 'muhurtham', 'muhurat', 'wedding day'],
  wedding: ['wedding', 'marriage', 'shaadi', 'wedding guest'],
  reception: ['reception'],
  engagement: ['engagement', 'betrothal', 'nischitartham'],
  mehendi: ['mehendi', 'mehndi', 'haldi', 'sangeet'],
  temple: ['temple', 'pooja', 'puja', 'varalakshmi'],
  festival: ['festival', 'diwali', 'pongal', 'onam', 'navratri', 'ugadi', 'festive', 'deepavali'],
  party: ['party', 'cocktail', 'evening', 'night out'],
  office: ['office', 'work', 'professional', 'corporate'],
  casual: ['casual', 'daily', 'everyday', 'college', 'travel'],
};

const parsePrice = (p: NewArrivalProduct): number => parseInt(String(p.price).replace(/[^0-9]/g, ''), 10) || 0;

const colorsIn = (text: string): string[] => {
  const t = text.toLowerCase();
  const found: string[] = [];
  for (const [name, def] of Object.entries(COLOR_TABLE)) {
    if (def.aliases.some((a) => new RegExp(`\\b${a}\\b`).test(t))) found.push(name);
  }
  return found;
};

export const enrich = (product: NewArrivalProduct): EnrichedProduct => {
  const text = `${product.title} ${product.description} ${product.eyebrow} ${product.tag} ${product.category}`.toLowerCase();
  const titleColors = colorsIn(product.title);
  const colors = titleColors.length ? titleColors : colorsIn(text);

  let fabric: Fabric = 'silk';
  for (const rule of FABRIC_RULES) {
    if (rule.keys.some((k) => text.includes(k))) {
      fabric = rule.fabric;
      break;
    }
  }

  const occasions = [...OCCASIONS_BY_FABRIC[fabric]];
  if (product.category === 'BRIDAL' && !occasions.includes('bridal')) occasions.unshift('bridal', 'wedding');

  const priceNum = parsePrice(product);
  // Rich, high-value pieces suit weddings regardless of fabric keyword.
  if (priceNum >= 30000 && !occasions.includes('wedding')) occasions.push('wedding');

  return {
    product,
    priceNum,
    colors,
    fabric,
    occasions,
    rgb: colors[0] ? COLOR_TABLE[colors[0]].rgb : null,
    text,
  };
};

let cache: EnrichedProduct[] | null = null;

export const getEnrichedCatalog = (): EnrichedProduct[] => {
  if (!cache) {
    const seen = new Set<string>();
    cache = getAllProducts()
      .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
      .map(enrich);
  }
  return cache;
};

export const formatINR = (n: number): string => `₹${Math.round(n).toLocaleString('en-IN')}`;
