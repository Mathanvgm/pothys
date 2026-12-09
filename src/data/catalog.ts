import pothysCatalog from './pothysCatalog.json';
import type { NewArrivalProduct } from './content';

export interface PothysCollection {
  id: string;
  handle: string;
  name: string;
  description: string;
  image: string;
  productsCount: number;
}

export interface PothysPage {
  slug: string;
  title: string;
  bodyHtml: string;
  summary: string;
}

export interface ProductSpecification {
  weave: string;
  fabric: string;
  zari: string;
  sareeLength: string;
  blousePiece: string;
  origin: string;
  craft: string;
  care: string;
}

export interface DetailedProduct extends NewArrivalProduct {
  sku: string;
  available: boolean;
  fullDescription: string;
  images: string[];
  rawPrice: number;
  originalPrice?: string;
  discount?: string;
  tags: string[];
  vendor?: string;
  collectionHandle?: string;
  variants?: Array<{
    id: string;
    title: string;
    price: number;
    sku: string;
    available: boolean;
    stock: number;
  }>;
  specifications: ProductSpecification;
}

function mapPothysProduct(p: any): NewArrivalProduct {
  const priceNum = Number(p.price) || 0;
  const emiVal = Math.max(100, Math.round(priceNum / 12));
  const compareAt = p.compareAtPrice ? Number(p.compareAtPrice) : undefined;
  const discountPct =
    compareAt && compareAt > priceNum
      ? `${Math.round(((compareAt - priceNum) / compareAt) * 100)}% OFF`
      : undefined;

  return {
    id: p.id,
    badge: priceNum > 25000 ? 'MASTERPIECE' : priceNum > 8000 ? 'HERITAGE' : 'NEW ARRIVAL',
    tag: p.tags?.[0] || p.vendor || 'POTHYS',
    eyebrow: (p.category || 'POTHYS COLLECTION').toUpperCase(),
    title: p.name,
    description: (p.description || `Authentic ${p.category} crafted by Pothys.`).slice(0, 160),
    price: `₹${priceNum.toLocaleString('en-IN')}`,
    originalPrice: compareAt && compareAt > priceNum ? `₹${compareAt.toLocaleString('en-IN')}` : undefined,
    discount: discountPct,
    emi: `₹${emiVal.toLocaleString('en-IN')}/mo`,
    category: (p.category || 'ALL').toUpperCase(),
    image: p.image || '',
    categorySlug: p.collectionHandle,
  };
}

const allCatalogProducts: NewArrivalProduct[] = (pothysCatalog.products || []).map(mapPothysProduct);

export const getAllCollections = (): PothysCollection[] => pothysCatalog.collections || [];

export const getCollectionByHandle = (handle: string): PothysCollection | undefined =>
  (pothysCatalog.collections || []).find((c) => c.handle === handle || c.id === handle);

export const getAllPages = (): PothysPage[] => pothysCatalog.pages || [];

export const getPageBySlug = (slug: string): PothysPage | undefined =>
  (pothysCatalog.pages || []).find((p) => p.slug === slug);

export const getProductById = (id: string): NewArrivalProduct | undefined =>
  allCatalogProducts.find((p) => p.id === id);

export const getAllProducts = (): NewArrivalProduct[] => allCatalogProducts;

export const getProductsByCollection = (handle: string): NewArrivalProduct[] => {
  if (!handle || handle === 'all') return allCatalogProducts;
  const normalized = handle.toLowerCase();
  return allCatalogProducts.filter(
    (p) =>
      p.categorySlug?.toLowerCase() === normalized ||
      p.category.toLowerCase() === normalized.replace(/-/g, ' ')
  );
};

export const getDetailedProduct = (id: string): DetailedProduct | undefined => {
  const base = getProductById(id);
  if (!base) return undefined;

  const raw = (pothysCatalog.products || []).find((p) => p.id === id);
  const titleLower = base.title.toLowerCase();
  const catLower = base.category.toLowerCase();

  let weave = 'Authentic Pothys Heritage Weave';
  if (titleLower.includes('kanchipuram') || catLower.includes('kanchipuram')) weave = 'Kanchipuram Korvai Silk';
  else if (titleLower.includes('samudrika') || catLower.includes('samudrika')) weave = 'Samudrika Pattu Bridal Zari';
  else if (titleLower.includes('parampara') || catLower.includes('parampara')) weave = 'Parampara Pattu Traditional Weave';
  else if (titleLower.includes('vasundhara') || catLower.includes('vasundhara')) weave = 'Vasundhara Pattu Lightweight Luxury';
  else if (titleLower.includes('mayuri') || catLower.includes('soft')) weave = 'Mayuri Menpattu Soft Silk';
  else if (catLower.includes('cotton')) weave = 'Fine Combed Handloom Cotton';
  else if (catLower.includes('men') || catLower.includes('dhoti')) weave = 'Traditional Zari Border & Menswear Craft';

  const rawPriceNum = raw?.price ? Number(raw.price) : parseInt(base.price.replace(/[^\d]/g, ''), 10) || 4999;
  const galleryImages = raw?.images && raw.images.length > 0 ? raw.images : [base.image];

  return {
    ...base,
    sku: raw?.sku || `POT-${base.id.toUpperCase().slice(0, 8)}`,
    available: raw ? raw.status !== 'out_of_stock' : true,
    fullDescription:
      raw?.description ||
      base.description ||
      'Crafted in the timeless tradition of Pothys, bringing together heritage weaving, rich texture, and enduring elegance.',
    images: galleryImages,
    rawPrice: rawPriceNum,
    tags: raw?.tags && raw.tags.length > 0 ? raw.tags : ['Pothys Heritage', base.category],
    vendor: raw?.vendor || 'Pothys',
    collectionHandle: raw?.collectionHandle || 'sarees',
    variants: raw?.variants || [],
    specifications: {
      weave,
      fabric: catLower.includes('cotton') ? '100% Pure Cotton' : catLower.includes('men') ? 'Pure Silk / Cotton Blend' : 'Pure Silk / Handloom',
      zari: catLower.includes('silk') || catLower.includes('pattu') ? 'Tested Gold Zari' : 'Traditional Border Finish',
      sareeLength: catLower.includes('saree') ? '5.50 Metres (Approx)' : 'Standard Tailored Fit',
      blousePiece: catLower.includes('saree') ? 'Matching Unstitched Blouse Included' : 'N/A',
      origin: 'Tamil Nadu, India',
      craft: 'Heritage Weaving & Textile Craftsmanship',
      care: 'Dry clean recommended for silk & zari garments.',
    },
  };
};
