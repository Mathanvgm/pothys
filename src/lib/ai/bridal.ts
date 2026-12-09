import { COLOR_TABLE, EnrichedProduct, Fabric, formatINR, getEnrichedCatalog, Occasion } from './attributes';
import { whatsappLink } from './assistant';

export interface BridalEventDef {
  id: string;
  label: string;
  occasion: Occasion;
  /** Share of the total budget. Re-normalised across the selected events. */
  weight: number;
  /** Days relative to the main wedding day (negative = before). */
  dayOffset: number;
  preferredFabrics: Fabric[];
  note: string;
}

export const BRIDAL_EVENTS: BridalEventDef[] = [
  { id: 'engagement', label: 'Engagement', occasion: 'engagement', weight: 14, dayOffset: -45, preferredFabrics: ['banarasi', 'tissue', 'raw silk', 'kanchipuram'], note: 'Rich but photo-friendly — jewel tones photograph beautifully.' },
  { id: 'mehendi', label: 'Mehendi & Haldi', occasion: 'mehendi', weight: 6, dayOffset: -2, preferredFabrics: ['kota', 'tussar', 'raw silk'], note: 'Light, comfortable weaves in fresh greens and yellows.' },
  { id: 'muhurtham', label: 'Muhurtham (Wedding)', occasion: 'bridal', weight: 38, dayOffset: 0, preferredFabrics: ['kanchipuram', 'paithani', 'banarasi'], note: 'The hero saree — pure zari, traditional colours and a heavy pallu.' },
  { id: 'temple', label: 'Temple Wedding / Pooja', occasion: 'temple', weight: 10, dayOffset: 1, preferredFabrics: ['kanchipuram', 'mangalagiri', 'paithani'], note: 'Traditional silks with temple borders.' },
  { id: 'reception', label: 'Reception', occasion: 'reception', weight: 20, dayOffset: 0, preferredFabrics: ['tissue', 'banarasi', 'designer', 'raw silk'], note: 'Sheen and drama for the evening.' },
  { id: 'family', label: 'Family Functions', occasion: 'festival', weight: 12, dayOffset: -10, preferredFabrics: ['tussar', 'raw silk', 'mangalagiri', 'kanchipuram'], note: 'Elegant, repeatable silks for relatives and gatherings.' },
];

export interface BridalInput {
  /** ISO date (yyyy-mm-dd) of the main wedding day. */
  weddingDate: string;
  budget: number;
  eventIds: string[];
  theme?: string;
  /** Additional family members who need coordinating outfits. */
  familyMembers: number;
  name?: string;
}

export interface PlannedEvent {
  def: BridalEventDef;
  date: Date;
  budget: number;
  picks: EnrichedProduct[];
  /** How much of the event budget the first pick uses. */
  spend: number;
}

export interface Reminder {
  date: Date;
  title: string;
  detail: string;
  urgent: boolean;
}

export interface BridalPlan {
  events: PlannedEvent[];
  reminders: Reminder[];
  familyTip: string | null;
  totalPlanned: number;
  leadSummary: string;
  whatsappHref: string;
}

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const themeScore = (e: EnrichedProduct, theme?: string) => {
  if (!theme) return 0;
  const key = theme.toLowerCase();
  const direct = COLOR_TABLE[key] ? [key] : Object.entries(COLOR_TABLE).filter(([, v]) => v.aliases.includes(key)).map(([k]) => k);
  return direct.some((c) => e.colors.includes(c)) ? 2.5 : 0;
};

/** Split the budget across events and pick the best-fit sarees for each. */
export const planBridal = (input: BridalInput): BridalPlan => {
  const wedding = new Date(input.weddingDate + 'T00:00:00');
  const selected = BRIDAL_EVENTS.filter((e) => input.eventIds.includes(e.id));
  const totalWeight = selected.reduce((s, e) => s + e.weight, 0) || 1;

  const catalog = getEnrichedCatalog().filter((e) => e.priceNum > 0);
  const used = new Set<string>();

  const events: PlannedEvent[] = selected.map((def) => {
    const budget = (input.budget * def.weight) / totalWeight;
    const pool = catalog
      .filter((e) => !used.has(e.product.id) && e.priceNum <= budget * 1.05)
      .map((e) => {
        const fabricScore = def.preferredFabrics.includes(e.fabric) ? 3 : 0;
        const occasionScore = e.occasions.includes(def.occasion) ? 2 : 0;
        // Prefer pieces that use the budget well, not tiny ones.
        const fit = Math.min(e.priceNum / budget, 1) * 2;
        return { e, s: fabricScore + occasionScore + fit + themeScore(e, input.theme) };
      })
      .sort((a, b) => b.s - a.s);

    const picks = pool.slice(0, 3).map((x) => x.e);
    if (picks[0]) used.add(picks[0].product.id);
    return { def, date: addDays(wedding, def.dayOffset), budget, picks, spend: picks[0]?.priceNum ?? 0 };
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reminders: Reminder[] = [];
  for (const ev of events) {
    const order = addDays(ev.date, -28);
    const fitting = addDays(ev.date, -10);
    reminders.push({
      date: order,
      title: `Finalise your ${ev.def.label} saree`,
      detail: 'Order now so there is time for blouse stitching, fall & pico and alterations.',
      urgent: order <= today,
    });
    reminders.push({
      date: fitting,
      title: `${ev.def.label}: blouse fitting`,
      detail: 'Try the blouse with the saree, jewellery and footwear.',
      urgent: fitting <= today,
    });
  }
  reminders.sort((a, b) => a.date.getTime() - b.date.getTime());

  const familyTip =
    input.familyMembers > 0
      ? `Coordinating ${input.familyMembers} family member${input.familyMembers > 1 ? 's' : ''}: choose a shared palette${
          input.theme ? ` around ${input.theme}` : ''
        } — for example the bride in the hero colour, close family in complementary shades, and everyone else in neutrals with matching gold zari.`
      : null;

  const totalPlanned = events.reduce((s, e) => s + e.spend, 0);
  const leadSummary = [
    input.name ? `Name: ${input.name}` : null,
    `Wedding date: ${wedding.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    `Budget: ${formatINR(input.budget)}`,
    `Events: ${events.map((e) => e.def.label).join(', ')}`,
    input.theme ? `Theme: ${input.theme}` : null,
    input.familyMembers ? `Family outfits: ${input.familyMembers}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    events,
    reminders,
    familyTip,
    totalPlanned,
    leadSummary,
    whatsappHref: whatsappLink(`Namaste Snehalayaa Silks! I planned my wedding wardrobe on your website and would like a bridal consultation.\n\n${leadSummary}`),
  };
};
