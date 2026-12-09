import { enrich, EnrichedProduct, Fabric, getEnrichedCatalog, Occasion } from './attributes';
import { similarProducts } from './recommend';

export type BodyType = 'petite' | 'average' | 'tall' | 'curvy';

export interface StyleInput {
  /** Starting point: a saree the customer is considering… */
  productId?: string;
  /** …or an occasion plus a colour/fabric hint. */
  occasion: Occasion;
  colorHint?: string;
  bodyType: BodyType;
}

export interface Look {
  base: EnrichedProduct | null;
  title: string;
  blouse: { pick: string; why: string };
  jewellery: { pick: string; why: string };
  footwear: { pick: string; why: string };
  hairstyle: { pick: string; why: string };
  drape: { pick: string; why: string };
  reasoning: string[];
  alternates: EnrichedProduct[];
}

const HEAVY: Fabric[] = ['kanchipuram', 'paithani', 'banarasi', 'tissue'];
const EARTHY: Fabric[] = ['tussar', 'raw silk', 'kota', 'linen', 'mangalagiri'];

const WARM = ['red', 'maroon', 'orange', 'yellow', 'gold', 'pink', 'brown'];
const PASTEL = ['cream', 'grey', 'pink', 'purple', 'blue'];

const isFormal = (o: Occasion) => ['bridal', 'wedding', 'reception', 'engagement', 'temple'].includes(o);

/** Rule-based styling — the merchandising team can review and tune every rule in this file. */
export const buildLook = (input: StyleInput): Look => {
  const catalog = getEnrichedCatalog();
  const base = input.productId ? catalog.find((e) => e.product.id === input.productId) ?? null : null;

  // If no saree was chosen, pick the best match for the occasion/colour so the advice is anchored to a real piece.
  let anchor = base;
  if (!anchor) {
    const wanted = input.colorHint?.toLowerCase();
    anchor =
      catalog
        .filter((e) => e.priceNum > 0 && e.occasions.includes(input.occasion))
        .map((e) => ({ e, s: (wanted && e.colors.includes(wanted) ? 3 : 0) + (isFormal(input.occasion) ? e.priceNum / 40000 : 1) }))
        .sort((a, b) => b.s - a.s)[0]?.e ?? null;
  }

  const fabric: Fabric = anchor?.fabric ?? 'silk';
  const colours = anchor?.colors ?? (input.colorHint ? [input.colorHint] : []);
  const warm = colours.some((c) => WARM.includes(c));
  const heavy = HEAVY.includes(fabric);
  const earthy = EARTHY.includes(fabric);
  const formal = isFormal(input.occasion);
  const reasoning: string[] = [];

  // ---- Blouse ----
  let blouse: Look['blouse'];
  if (heavy) {
    blouse = {
      pick: 'Boat-neck or round-neck blouse with elbow sleeves, in a matching or contrast zari-woven fabric',
      why: 'A heavy border and pallu already carry the look — a clean neckline keeps the focus on the weave.',
    };
  } else if (fabric === 'tussar' || fabric === 'raw silk') {
    blouse = {
      pick: 'High-neck or collared blouse in a contrast solid, or a boat-neck with embroidered sleeves',
      why: 'Textured silks pair well with structured necklines and a single contrasting colour.',
    };
  } else if (fabric === 'kota' || fabric === 'linen') {
    blouse = {
      pick: 'Sleeveless or short-sleeve blouse with a deep round neck; ikat or block-print for a statement',
      why: 'Light, breathable weaves feel best with simple, comfortable blouse cuts.',
    };
  } else {
    blouse = {
      pick: 'Classic boat-neck with three-quarter sleeves in a contrast shade',
      why: 'A versatile cut that works across most silks and occasions.',
    };
  }
  reasoning.push(`${blouse.why}`);

  // ---- Jewellery ----
  let jewellery: Look['jewellery'];
  if (fabric === 'kanchipuram' || fabric === 'paithani' || (warm && formal)) {
    jewellery = {
      pick: 'Antique temple gold: long haram, jhumkas, vanki or armlet and a maang tikka',
      why: 'Temple gold echoes the zari and the traditional motifs on the border.',
    };
  } else if (fabric === 'tissue' || fabric === 'designer' || input.occasion === 'reception') {
    jewellery = {
      pick: 'Kundan or polki choker with chandbali earrings; keep bangles slim',
      why: 'Sheen on the fabric calls for brilliant stones rather than heavy gold.',
    };
  } else if (earthy) {
    jewellery = {
      pick: 'Oxidised silver or terracotta pieces — statement earrings and a single neckpiece',
      why: 'Earthy, textured weaves look best with matte metals and handcrafted pieces.',
    };
  } else {
    jewellery = {
      pick: 'Pearl drops with a delicate gold chain',
      why: 'Understated pieces keep a softer saree elegant without crowding it.',
    };
  }
  reasoning.push(jewellery.why);

  // ---- Footwear ----
  let footwear: Look['footwear'];
  if (formal) {
    footwear = {
      pick: input.bodyType === 'petite' ? 'Gold block heels or wedges (about 2–3 inches)' : 'Embellished flats or low block heels in gold or tan',
      why: input.bodyType === 'petite' ? 'A little height lengthens the drape and keeps the pleats from pooling.' : 'Long ceremonies call for comfort without losing polish.',
    };
  } else if (input.occasion === 'office') {
    footwear = { pick: 'Tan or nude flats, or neat kolhapuris', why: 'Comfortable for a full day on your feet.' };
  } else {
    footwear = { pick: 'Juttis or metallic flats', why: 'Easy to walk in and a natural pairing for festive and day-time events.' };
  }

  // ---- Hairstyle ----
  let hairstyle: Look['hairstyle'];
  if (input.occasion === 'bridal' || input.occasion === 'wedding' || input.occasion === 'temple') {
    hairstyle = { pick: 'Low bun or braided bun with fresh jasmine; add a maang tikka', why: 'A traditional updo frames the neckline and shows off temple jewellery.' };
  } else if (input.occasion === 'reception' || input.occasion === 'party') {
    hairstyle = { pick: 'Soft side-swept waves or a sleek low ponytail', why: 'Modern styling balances a rich saree for evening events.' };
  } else {
    hairstyle = { pick: 'Loose waves, a half-up knot or a simple plait', why: 'Relaxed hair suits lighter fabrics and daytime wear.' };
  }

  // ---- Drape by body type ----
  const drapes: Record<BodyType, { pick: string; why: string }> = {
    petite: { pick: 'Narrow pleats (5–6), pallu pinned high on the shoulder, saree worn at the natural waist', why: 'Vertical lines and a high pallu add length.' },
    average: { pick: 'Classic Nivi drape with 7 even pleats', why: 'Balanced proportions suit the traditional drape.' },
    tall: { pick: 'Wider pleats and a loose, flowing pallu — or try the Bengali or open-pallu style', why: 'You can carry volume and dramatic drapes beautifully.' },
    curvy: { pick: 'Slightly narrower pleats tucked at the side, pallu pinned flat and lightly spread', why: 'Reduces bulk at the waist while keeping the fall elegant.' },
  };
  const drape = drapes[input.bodyType];
  reasoning.push(`${drape.why}`);

  if (heavy && formal) reasoning.push('For a long ceremony, keep the blouse lined and the pallu pinned securely so the zari stays comfortable.');
  if (!warm && colours.length && colours.every((c) => PASTEL.includes(c))) reasoning.push('Soft shades take gold and pearl accents well — avoid mixing too many metals.');

  const alternates = anchor ? similarProducts(anchor.product.id, 3) : [];

  return {
    base: anchor,
    title: anchor ? `Look built around "${anchor.product.title}"` : 'Your styled look',
    blouse,
    jewellery,
    footwear,
    hairstyle,
    drape,
    reasoning,
    alternates,
  };
};

export const OCCASION_OPTIONS: { value: Occasion; label: string }[] = [
  { value: 'wedding', label: 'Wedding guest' },
  { value: 'bridal', label: 'Bridal' },
  { value: 'reception', label: 'Reception' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'temple', label: 'Temple / Pooja' },
  { value: 'festival', label: 'Festival' },
  { value: 'party', label: 'Evening party' },
  { value: 'office', label: 'Office' },
  { value: 'casual', label: 'Casual' },
];

export const BODY_OPTIONS: { value: BodyType; label: string }[] = [
  { value: 'petite', label: 'Petite' },
  { value: 'average', label: 'Average' },
  { value: 'tall', label: 'Tall' },
  { value: 'curvy', label: 'Curvy' },
];

// Re-exported so UI code can enrich arbitrary products if needed.
export { enrich };
