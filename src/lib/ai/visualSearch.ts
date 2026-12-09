import { EnrichedProduct, getEnrichedCatalog } from './attributes';

export type RGB = [number, number, number];

export interface PaletteColor {
  rgb: RGB;
  weight: number;
}

const paletteCache = new Map<string, PaletteColor[] | null>();

const clamp = (n: number) => Math.max(0, Math.min(255, n));

/** Perceptual-ish colour distance ("redmean"), 0 = identical, ~765 = opposite. */
export const colorDistance = (a: RGB, b: RGB): number => {
  const rm = (a[0] + b[0]) / 2;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
};

const saturation = ([r, g, b]: RGB): number => {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  return mx === 0 ? 0 : (mx - mn) / mx;
};

/** Reduce a drawn image to its 3 most prominent colours, ignoring flat backgrounds. */
const paletteFromCanvas = (img: CanvasImageSource, w: number, h: number): PaletteColor[] => {
  const size = 40;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = Math.max(8, Math.round((size * h) / w));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const bins = new Map<number, { r: number; g: number; b: number; n: number; score: number }>();
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      if (data[i + 3] < 128) continue;
      const rgb: RGB = [data[i], data[i + 1], data[i + 2]];
      const mx = Math.max(...rgb);
      const mn = Math.min(...rgb);
      // Skip near-white / near-black backdrops and very flat greys.
      if (mn > 232 || mx < 24) continue;
      const sat = saturation(rgb);
      // Centre pixels matter more (the saree is usually in the middle), saturated colours matter more.
      const centre = 1 - Math.hypot((x - cx) / cx, (y - cy) / cy) * 0.5;
      const weight = (0.35 + sat) * Math.max(0.3, centre);
      const key = ((rgb[0] >> 5) << 6) | ((rgb[1] >> 5) << 3) | (rgb[2] >> 5);
      const b = bins.get(key) ?? { r: 0, g: 0, b: 0, n: 0, score: 0 };
      b.r += rgb[0];
      b.g += rgb[1];
      b.b += rgb[2];
      b.n += 1;
      b.score += weight;
      bins.set(key, b);
    }
  }

  const sorted = [...bins.values()].sort((a, b) => b.score - a.score);
  const total = sorted.reduce((s, b) => s + b.score, 0) || 1;
  const out: PaletteColor[] = [];
  for (const b of sorted) {
    const rgb: RGB = [clamp(b.r / b.n), clamp(b.g / b.n), clamp(b.b / b.n)];
    // Skip colours that are nearly identical to one already chosen.
    if (out.some((o) => colorDistance(o.rgb, rgb) < 70)) continue;
    out.push({ rgb, weight: b.score / total });
    if (out.length === 3) break;
  }
  return out;
};

/** Smaller thumbnails make palette extraction fast on Shopify-hosted product images. */
const thumbUrl = (url: string) => {
  if (url.includes('cdn.shopify.com')) return url + (url.includes('?') ? '&' : '?') + 'width=140';
  return url;
};

const loadImage = (src: string, cors: boolean): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed'));
    img.src = src;
  });

export const paletteFromFile = async (file: File): Promise<{ palette: PaletteColor[]; previewUrl: string }> => {
  // The photo is read entirely in the browser — it is never uploaded or stored.
  const previewUrl = URL.createObjectURL(file);
  const img = await loadImage(previewUrl, false);
  const palette = paletteFromCanvas(img, img.naturalWidth || 1, img.naturalHeight || 1);
  return { palette, previewUrl };
};

const paletteForProduct = async (e: EnrichedProduct): Promise<PaletteColor[] | null> => {
  const id = e.product.id;
  if (paletteCache.has(id)) return paletteCache.get(id) ?? null;
  try {
    const img = await loadImage(thumbUrl(e.product.image), true);
    const p = paletteFromCanvas(img, img.naturalWidth || 1, img.naturalHeight || 1);
    paletteCache.set(id, p.length ? p : null);
    return p.length ? p : null;
  } catch {
    paletteCache.set(id, null);
    return null;
  }
};

export interface VisualMatch {
  item: EnrichedProduct;
  /** 0–100 */
  similarity: number;
}

/** Similarity between two weighted palettes: for every colour in the query find the closest one in the product. */
const paletteSimilarity = (query: PaletteColor[], candidate: PaletteColor[]): number => {
  let score = 0;
  let wsum = 0;
  for (const q of query) {
    const best = Math.min(...candidate.map((c) => colorDistance(q.rgb, c.rgb)));
    // 0 distance → 1, ≥ 260 → 0
    score += Math.max(0, 1 - best / 260) * q.weight;
    wsum += q.weight;
  }
  return wsum ? score / wsum : 0;
};

/**
 * Rank the catalogue by visual similarity to the query palette.
 * Product images that cannot be read (blocked or missing) fall back to the colour named in their title.
 */
export const visualSearch = async (
  query: PaletteColor[],
  onProgress?: (done: number, total: number) => void,
  limit = 8
): Promise<VisualMatch[]> => {
  const catalog = getEnrichedCatalog().filter((e) => e.product.image);
  const results: VisualMatch[] = [];
  let done = 0;
  let cursor = 0;

  const worker = async () => {
    while (cursor < catalog.length) {
      const e = catalog[cursor++];
      let cand = await paletteForProduct(e);
      if (!cand && e.rgb) cand = [{ rgb: e.rgb, weight: 1 }];
      if (cand) results.push({ item: e, similarity: Math.round(paletteSimilarity(query, cand) * 100) });
      done++;
      onProgress?.(done, catalog.length);
    }
  };

  await Promise.all(Array.from({ length: 8 }, worker));
  return results.sort((a, b) => b.similarity - a.similarity).slice(0, limit);
};
