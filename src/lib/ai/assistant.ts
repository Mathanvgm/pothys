import {
  COLOR_TABLE,
  EnrichedProduct,
  Fabric,
  formatINR,
  getEnrichedCatalog,
  Occasion,
  OCCASION_KEYWORDS,
} from './attributes';

export const WHATSAPP_NUMBER = '918925932202';

export const whatsappLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

/** What the assistant has understood so far — carried across turns so answers can be refined. */
export interface Criteria {
  budgetMin?: number;
  budgetMax?: number;
  colors: string[];
  fabrics: Fabric[];
  occasions: Occasion[];
}

export const emptyCriteria = (): Criteria => ({ colors: [], fabrics: [], occasions: [] });

const FABRIC_WORDS: { fabric: Fabric; keys: string[] }[] = [
  { fabric: 'kanchipuram', keys: ['kanchipuram', 'kanjivaram', 'kanchivaram', 'kancheevaram'] },
  { fabric: 'paithani', keys: ['paithani'] },
  { fabric: 'banarasi', keys: ['banarasi', 'banaras'] },
  { fabric: 'tissue', keys: ['tissue'] },
  { fabric: 'tussar', keys: ['tussar'] },
  { fabric: 'raw silk', keys: ['raw silk'] },
  { fabric: 'mangalagiri', keys: ['mangalagiri'] },
  { fabric: 'modal silk', keys: ['modal'] },
  { fabric: 'kota', keys: ['kota'] },
  { fabric: 'linen', keys: ['linen'] },
  { fabric: 'designer', keys: ['designer'] },
];

const toNumber = (raw: string, suffix?: string): number => {
  const n = parseFloat(raw.replace(/,/g, ''));
  if (!suffix) return n;
  const s = suffix.toLowerCase();
  if (s === 'k') return n * 1000;
  if (s === 'l' || s === 'lakh' || s === 'lakhs') return n * 100000;
  return n;
};

/** Pull budget, colour, fabric and occasion out of natural language. */
export const parseIntent = (message: string): Criteria => {
  const t = message.toLowerCase().replace(/₹|rs\.?|inr/g, ' ');
  const c = emptyCriteria();
  const NUM = '(\\d[\\d,]*(?:\\.\\d+)?)\\s*(k|lakhs?|l)?';

  const between = t.match(new RegExp(`between\\s*${NUM}\\s*(?:and|to|-)\\s*${NUM}`));
  const range = t.match(new RegExp(`${NUM}\\s*(?:-|to)\\s*${NUM}`));
  const under = t.match(new RegExp(`(?:under|below|less than|upto|up to|within|max(?:imum)?|budget(?: of)?|around|about)\\s*${NUM}`));
  const above = t.match(new RegExp(`(?:above|over|more than|starting|min(?:imum)?)\\s*${NUM}`));

  if (between) {
    c.budgetMin = toNumber(between[1], between[2]);
    c.budgetMax = toNumber(between[3], between[4]);
  } else if (under) {
    c.budgetMax = toNumber(under[1], under[2]);
  } else if (above) {
    c.budgetMin = toNumber(above[1], above[2]);
  } else if (range) {
    c.budgetMin = toNumber(range[1], range[2]);
    c.budgetMax = toNumber(range[3], range[4]);
  } else {
    const bare = t.match(new RegExp(`\\b${NUM}\\b`));
    if (bare) {
      const v = toNumber(bare[1], bare[2]);
      if (v >= 500) c.budgetMax = v;
    }
  }

  for (const [name, def] of Object.entries(COLOR_TABLE)) {
    if (def.aliases.some((a) => new RegExp(`\\b${a}\\b`).test(t))) c.colors.push(name);
  }
  for (const f of FABRIC_WORDS) {
    if (f.keys.some((k) => t.includes(k))) c.fabrics.push(f.fabric);
  }
  for (const [occ, keys] of Object.entries(OCCASION_KEYWORDS) as [Occasion, string[]][]) {
    if (keys.some((k) => t.includes(k))) c.occasions.push(occ);
  }
  return c;
};

const hasAny = (c: Criteria) =>
  c.budgetMax !== undefined || c.budgetMin !== undefined || c.colors.length || c.fabrics.length || c.occasions.length;

/** Merge a new turn into the running criteria; "any/cheaper/something else" style words are handled by the caller. */
export const mergeCriteria = (prev: Criteria, next: Criteria): Criteria => ({
  budgetMin: next.budgetMin ?? prev.budgetMin,
  budgetMax: next.budgetMax ?? prev.budgetMax,
  colors: next.colors.length ? next.colors : prev.colors,
  fabrics: next.fabrics.length ? next.fabrics : prev.fabrics,
  occasions: next.occasions.length ? next.occasions : prev.occasions,
});

const scoreProduct = (e: EnrichedProduct, c: Criteria): number => {
  let s = 0;
  if (c.colors.length) s += c.colors.some((x) => e.colors.includes(x)) ? 3 : 0;
  if (c.fabrics.length) s += c.fabrics.includes(e.fabric) ? 3 : 0;
  if (c.occasions.length) s += c.occasions.filter((o) => e.occasions.includes(o)).length * 1.5;
  return s;
};

const withinBudget = (e: EnrichedProduct, c: Criteria) =>
  (c.budgetMax === undefined || e.priceNum <= c.budgetMax) && (c.budgetMin === undefined || e.priceNum >= c.budgetMin);

export interface SearchResult {
  products: EnrichedProduct[];
  relaxed: string[];
}

/** Filter the live catalogue; if nothing matches, relax constraints one by one and say which. */
export const searchCatalog = (c: Criteria, limit = 6): SearchResult => {
  const catalog = getEnrichedCatalog().filter((e) => e.priceNum > 0);
  const rank = (list: EnrichedProduct[], cc: Criteria) =>
    list
      .map((e) => ({ e, s: scoreProduct(e, cc) }))
      .filter((x) => (hasAny({ ...cc, budgetMax: undefined, budgetMin: undefined }) ? x.s > 0 : true))
      .sort((a, b) => b.s - a.s || b.e.priceNum - a.e.priceNum)
      .map((x) => x.e);

  let strict = rank(catalog.filter((e) => withinBudget(e, c)), c);
  if (strict.length) return { products: strict.slice(0, limit), relaxed: [] };

  const relaxed: string[] = [];
  // 1. Drop colour
  if (c.colors.length) {
    strict = rank(catalog.filter((e) => withinBudget(e, c)), { ...c, colors: [] });
    if (strict.length) return { products: strict.slice(0, limit), relaxed: ['colour'] };
    relaxed.push('colour');
  }
  // 2. Drop fabric
  if (c.fabrics.length) {
    strict = rank(catalog.filter((e) => withinBudget(e, c)), { ...c, colors: [], fabrics: [] });
    if (strict.length) return { products: strict.slice(0, limit), relaxed: [...relaxed, 'fabric'] };
    relaxed.push('fabric');
  }
  // 3. Stretch the budget by 25%
  if (c.budgetMax !== undefined) {
    const stretched = { ...c, budgetMax: c.budgetMax * 1.25 };
    const near = rank(catalog.filter((e) => withinBudget(e, stretched)), c);
    if (near.length) return { products: near.slice(0, limit), relaxed: ['budget (slightly above)'] };
  }
  return { products: [], relaxed };
};

/** Short FAQ / knowledge base for care, delivery and returns. */
const FAQ: { keys: string[]; answer: string }[] = [
  {
    keys: ['care', 'wash', 'clean', 'dry clean', 'store', 'preserve', 'maintain'],
    answer:
      'Care for silk: dry-clean the first few washes, store folded in a muslin cloth, refold every few months along different creases, and keep away from direct sunlight and perfumes. Cotton, linen and kota sarees can be gently hand-washed in cold water with a mild detergent.',
  },
  {
    keys: ['delivery', 'shipping', 'ship', 'dispatch', 'courier', 'how long', 'when will'],
    answer:
      'We offer free shipping across India on orders above ₹5,000 and free international shipping above ₹50,000. Ready-to-ship pieces are usually dispatched within 1–2 working days.',
  },
  {
    keys: ['return', 'exchange', 'refund', 'cancel'],
    answer:
      'For returns, exchanges or cancellations, please message us on WhatsApp with your order number and photos of the piece — our team will guide you through the policy for your order.',
  },
  {
    keys: ['authentic', 'pure silk', 'silk mark', 'genuine', 'original', 'zari', 'real silk'],
    answer:
      'Our silks are handwoven and Silk Mark certified, and our zari is tested for purity. If you would like proof for a specific saree, our team can share certificates and close-up photos.',
  },
  {
    keys: ['payment', 'cod', 'cash on delivery', 'emi', 'upi', 'card'],
    answer:
      'You can pay online by UPI, cards and net banking at checkout. For anything else (including cash on delivery availability), our team on WhatsApp will help.',
  },
  {
    keys: ['store', 'shop', 'showroom', 'visit', 'address', 'location', 'timing', 'open'],
    answer:
      'Our flagship is at SVAP TEXTILES LLP, No. 23, Venkatanarayana Road, T. Nagar, Chennai – 600017. Open Monday–Sunday, 10:00 AM – 9:00 PM IST.',
  },
];

const HANDOFF_WORDS = ['human', 'agent', 'person', 'whatsapp', 'call me', 'talk to', 'speak to', 'sales', 'executive', 'associate'];

export interface AssistantReply {
  text: string;
  products: EnrichedProduct[];
  chips: string[];
  handoff?: { label: string; href: string };
  criteria: Criteria;
}

const describe = (c: Criteria): string => {
  const parts: string[] = [];
  if (c.colors.length) parts.push(c.colors.join(' / '));
  if (c.fabrics.length) parts.push(c.fabrics.join(' / '));
  if (c.occasions.length) parts.push(`for ${c.occasions.join(' / ')}`);
  if (c.budgetMin !== undefined && c.budgetMax !== undefined) parts.push(`${formatINR(c.budgetMin)}–${formatINR(c.budgetMax)}`);
  else if (c.budgetMax !== undefined) parts.push(`under ${formatINR(c.budgetMax)}`);
  else if (c.budgetMin !== undefined) parts.push(`above ${formatINR(c.budgetMin)}`);
  return parts.join(', ');
};

const clarifier = (c: Criteria): { text: string; chips: string[] } => {
  if (!c.occasions.length)
    return {
      text: 'Happy to help! What is the occasion?',
      chips: ['Wedding', 'Reception', 'Festival', 'Office', 'Temple'],
    };
  if (c.budgetMax === undefined && c.budgetMin === undefined)
    return {
      text: 'Lovely. What budget are you comfortable with?',
      chips: ['Under ₹5,000', 'Under ₹15,000', 'Under ₹30,000', 'Above ₹30,000'],
    };
  if (!c.colors.length)
    return {
      text: 'Any colour you have in mind?',
      chips: ['Maroon', 'Green', 'Blue', 'Pink', 'Yellow', 'Surprise me'],
    };
  return { text: 'Anything else you would like to refine — fabric, colour or budget?', chips: ['Tussar', 'Kota', 'Raw silk'] };
};

/**
 * One conversational turn. Deterministic and runs in the browser over the live catalogue.
 * To plug in a hosted LLM, replace this function body with a call to your API route and keep the return shape.
 */
export const respond = (message: string, previous: Criteria): AssistantReply => {
  const t = message.toLowerCase().trim();

  if (HANDOFF_WORDS.some((w) => t.includes(w))) {
    return {
      text: 'Of course — I will connect you with a Snehalayaa sales associate on WhatsApp, who can also show you pieces over a video call.',
      products: [],
      chips: [],
      handoff: {
        label: 'Chat with a stylist on WhatsApp',
        href: whatsappLink(`Namaste Snehalayaa Silks, I was chatting with your website assistant${describe(previous) ? ` about ${describe(previous)}` : ''} and would like personal help.`),
      },
      criteria: previous,
    };
  }

  if (/^(hi|hello|hey|namaste|vanakkam|hii+)\b/.test(t) && t.length < 25) {
    return {
      text: 'Namaste! I am your Snehalayaa shopping assistant. Tell me what you are looking for — for example "maroon silk saree for a wedding reception under 15,000".',
      products: [],
      chips: ['Wedding saree', 'Festival saree', 'Office wear', 'Under ₹10,000'],
      criteria: previous,
    };
  }

  const faq = FAQ.find((f) => f.keys.some((k) => t.includes(k)));
  const parsed = parseIntent(message);
  if (faq && !hasAny(parsed)) {
    return {
      text: faq.answer,
      products: [],
      chips: ['Show me sarees', 'Talk to a person'],
      criteria: previous,
    };
  }

  if (/(start over|reset|new search|clear)/.test(t)) {
    return { text: 'Fresh start! What are you shopping for?', products: [], chips: ['Wedding', 'Festival', 'Office', 'Reception'], criteria: emptyCriteria() };
  }

  const wantsAny = /(surprise|any colou?r|anything|no preference|doesn'?t matter)/.test(t);
  let merged = mergeCriteria(previous, parsed);
  if (wantsAny) merged = { ...merged, colors: previous.colors };

  // Not enough to search on yet → ask a clarifying question.
  const needsBudgetOrColour = merged.occasions.length && !merged.colors.length && merged.budgetMax === undefined && merged.budgetMin === undefined;

  if (!hasAny(merged)) {
    const q = clarifier(merged);
    return { text: q.text, products: [], chips: q.chips, criteria: merged };
  }
  if (needsBudgetOrColour && !hasAny({ ...parsed, occasions: [] })) {
    const q = clarifier(merged);
    return { text: q.text, products: [], chips: q.chips, criteria: merged };
  }
  const { products, relaxed } = searchCatalog(merged);

  if (!products.length) {
    return {
      text: `I could not find an exact match for ${describe(merged) || 'that'}. Try loosening the budget or colour — or let our stylists find something from the showroom.`,
      products: [],
      chips: ['Start over', 'Talk to a person'],
      handoff: {
        label: 'Ask a stylist on WhatsApp',
        href: whatsappLink(`Namaste Snehalayaa Silks, I am looking for ${describe(merged)} and could not find it on the website.`),
      },
      criteria: merged,
    };
  }

  const q = clarifier(merged);
  const intro = relaxed.length
    ? `Nothing matched every detail exactly, so I relaxed the ${relaxed.join(' and ')}. Here are the closest pieces for ${describe(merged)}:`
    : `Here are ${products.length} pieces for ${describe(merged)}:`;
  return { text: intro, products, chips: ['Talk to a person', ...q.chips.slice(0, 3)], criteria: merged };
};
