import { getDetailedProduct, getAllProducts, DetailedProduct } from '@/data/catalog';
import { getAdminStore } from '@/lib/adminData';
import { assetPath } from '@/lib/assetPath';

/**
 * Looks up a product from the admin store and normalizes it into `DetailedProduct` shape.
 */
export function getAdminProductAsDetailed(id: string): DetailedProduct | undefined {
  const store = getAdminStore();
  const p = store.products.find((prod) => prod.id === id);
  if (!p) return undefined;

  const sellingPrice = p.discountPrice || p.price;
  const originalPrice = p.discountPrice ? p.price : undefined;
  const rawPriceNum = p.rawDiscountPrice || p.rawPrice;
  const emiVal = Math.round(rawPriceNum / 24);

  let discountLabel: string | undefined;
  if (p.discountPrice && p.rawDiscountPrice && p.rawPrice > p.rawDiscountPrice) {
    const pct = Math.round(((p.rawPrice - p.rawDiscountPrice) / p.rawPrice) * 100);
    discountLabel = `${pct}% OFF`;
  } else if (p.discountPrice) {
    discountLabel = 'Special Bridal Offer';
  }

  return {
    id: p.id,
    sku: p.sku,
    title: p.title,
    badge: p.isJustArrived ? 'NEW ARRIVAL' : rawPriceNum > 35000 ? 'MASTERPIECE' : 'HERITAGE HEIRLOOMS',
    tag: p.tags?.[0] || 'PURE SILK MARK',
    eyebrow: (p.submenuTitle || p.category || 'AUTHENTIC HANDLOOM').toUpperCase(),
    description: p.description || 'Authentic pure silk drape meticulously handcrafted by master weavers.',
    price: sellingPrice,
    emi: `₹${emiVal.toLocaleString('en-IN')}/mo`,
    category: p.category.toUpperCase() as any,
    image: assetPath(p.images?.[0] || '/assets/images/categories/bridal-collection.jpg'),
    available: p.stock > 0,
    fullDescription:
      p.description ||
      'Woven with heritage pitlooms by master weavers of Snehalayaa Silks. Every thread carries decades of temple weaving lineage, featuring certified pure silk and ornate zari work.',
    images: p.images && p.images.length > 0 ? p.images.map(assetPath) : [assetPath('/assets/images/categories/bridal-collection.jpg')],
    rawPrice: rawPriceNum,
    originalPrice,
    discount: discountLabel,
    tags: p.tags && p.tags.length > 0 ? p.tags : ['Pure Silk Mark', 'Handloom', 'Bridal Heirloom'],
    specifications: {
      weave: 'Authentic Traditional Handloom Korvai',
      fabric: p.fabric || '100% Pure Mulberry Silk (Silk Mark Certified)',
      zari: 'Certified Tested Gold Zari (Silver alloy core with electroplated gold)',
      sareeLength: '5.50 Metres (Approx)',
      blousePiece: '0.80 Metres Matching Unstitched Blouse Piece Included',
      origin: 'Kanchipuram, Tamil Nadu',
      craft: 'Traditional Handloom Weaving on Traditional Pit Looms',
      care: 'Dry clean only. Store wrapped in breathable muslin or soft cotton cloth. Air periodically in shade.',
    },
  };
}

/**
 * Resolves a product by ID from either the static catalog or the admin store.
 * Falls back to the first catalog item if no matching ID is provided.
 */
export function resolveProductForTryOn(id?: string): DetailedProduct | undefined {
  if (id) {
    const found = getDetailedProduct(id) || getAdminProductAsDetailed(id);
    if (found) return found;
  }
  const first = getAllProducts()[0];
  return first ? getDetailedProduct(first.id) : undefined;
}
