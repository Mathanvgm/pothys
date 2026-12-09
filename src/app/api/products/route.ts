import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ProductModel } from '@/models/Product';
import { getAdminStore } from '@/lib/adminData';

export const dynamic = 'force-dynamic';

const PRODUCTS_CACHE_TTL_MS = 60_000;
let cachedPayload: { products: any[]; expiresAt: number } | null = null;
let inFlightFetch: Promise<any[]> | null = null;

async function loadPublicProducts(): Promise<any[]> {
  let mongoProducts: any[] = [];

  // 1. Try Direct MongoDB Atlas connection with field projection
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const docs = await ProductModel.find({ status: { $ne: 'inactive' } })
        .select('id sku name title category price stock status image images description tags isJustArrived createdAt')
        .sort({ createdAt: -1 })
        .lean();
      if (docs && docs.length > 0) {
        mongoProducts = docs;
      }
    }
  } catch (dbErr: any) {
    console.warn('Direct MongoDB fetch notice:', dbErr.message);
  }

  // 2. Try Backend API on port 5001 if direct Mongo returned nothing
  let backendProducts: any[] = [];
  if (mongoProducts.length === 0) {
    const backendUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
    try {
      const res = await fetch(`${backendUrl}/api/products`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          backendProducts = data;
        } else if (data?.products && Array.isArray(data.products)) {
          backendProducts = data.products;
        }
      }
    } catch {
      // Fallback
    }
  }

  const store = getAdminStore();
  const localProducts = store.products.filter((p) => !p.deletedAt && p.status !== 'hidden');

  const seenIds = new Set<string>();
  const allProducts: any[] = [];

  const sourceProducts = mongoProducts.length > 0 ? mongoProducts : backendProducts;

  // Add Atlas/Backend products first
  sourceProducts.forEach((p: any) => {
    const id = String(p.id || p._id || '');
    if (!id || p.status === 'inactive' || p.status === 'hidden') return;
    seenIds.add(id);
    if (p.sku) seenIds.add(p.sku);

    const rawPriceNum = Number(p.price) || 25000;
    const emiVal = Math.round(rawPriceNum / 24);
    const categoryName = (p.category || 'KANJIVARAM SILK').toUpperCase();

    allProducts.push({
      id,
      sku: p.sku || `SNH-${id}`,
      badge: p.isJustArrived ? 'NEW' : rawPriceNum > 35000 ? 'MASTERPIECE' : 'HERITAGE',
      tag: (p.tags && p.tags[0]) || 'PURE SILK MARK',
      eyebrow: categoryName,
      title: p.name || p.title || 'Pure Handloom Silk Saree',
      description: (p.description || 'Authentic pure silk drape meticulously handcrafted by master weavers.').slice(0, 160),
      price: typeof p.price === 'string' && p.price.startsWith('₹') ? p.price : `₹${rawPriceNum.toLocaleString('en-IN')}`,
      originalPrice: undefined,
      discount: undefined,
      emi: `₹${emiVal.toLocaleString('en-IN')}/mo`,
      category: categoryName,
      image: p.image || (p.images && p.images[0]) || '/assets/images/categories/bridal-collection.jpg',
      categorySlug: (p.category || 'kanjivaram').toLowerCase().replace(/\s+/g, '-'),
      isJustArrived: p.isJustArrived !== false,
      stock: p.stock ?? 1,
    });
  });

  // Append local products that aren't already represented
  localProducts.forEach((p) => {
    if (seenIds.has(p.id) || (p.sku && seenIds.has(p.sku))) return;
    const rawPriceNum = p.rawDiscountPrice || p.rawPrice;
    const emiVal = Math.round(rawPriceNum / 24);
    const sellingPrice = p.discountPrice || p.price;
    const origPrice = p.discountPrice ? p.price : undefined;

    let discountBadge: string | undefined = undefined;
    if (p.discountPrice && p.rawDiscountPrice && p.rawPrice > p.rawDiscountPrice) {
      const pct = Math.round(((p.rawPrice - p.rawDiscountPrice) / p.rawPrice) * 100);
      discountBadge = `${pct}% OFF`;
    } else if (p.discountPrice) {
      discountBadge = 'Special Offer';
    }

    allProducts.push({
      id: p.id,
      sku: p.sku,
      badge: p.isJustArrived ? 'NEW' : p.rawPrice > 35000 ? 'MASTERPIECE' : 'HERITAGE',
      tag: p.tags?.[0] || 'PURE SILK MARK',
      eyebrow: (p.submenuTitle || p.category || 'AUTHENTIC HANDLOOM').toUpperCase(),
      title: p.title,
      description: (p.description || 'Authentic pure silk drape meticulously handcrafted by master weavers.').slice(0, 160),
      price: sellingPrice,
      originalPrice: origPrice,
      discount: discountBadge,
      emi: `₹${emiVal.toLocaleString('en-IN')}/mo`,
      category: p.category.toUpperCase(),
      image: p.images?.[0] || '/assets/images/categories/bridal-collection.jpg',
      submenuId: p.submenuId,
      submenuTitle: p.submenuTitle,
      categorySlug: p.categorySlug,
      isJustArrived: !!p.isJustArrived,
      stock: p.stock,
    });
  });

  return allProducts;
}

export async function GET() {
  try {
    const now = Date.now();
    if (cachedPayload && cachedPayload.expiresAt > now) {
      return NextResponse.json(
        { products: cachedPayload.products },
        { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=120' } }
      );
    }

    if (!inFlightFetch) {
      inFlightFetch = loadPublicProducts().finally(() => {
        inFlightFetch = null;
      });
    }

    const allProducts = await inFlightFetch;
    cachedPayload = {
      products: allProducts,
      expiresAt: Date.now() + PRODUCTS_CACHE_TTL_MS,
    };

    return NextResponse.json(
      { products: allProducts },
      { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=120' } }
    );
  } catch (error: any) {
    console.error('Failed to get public products:', error);
    return NextResponse.json({ error: 'Failed to retrieve products' }, { status: 500 });
  }
}
