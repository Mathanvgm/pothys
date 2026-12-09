import fs from 'fs';
import path from 'path';
import pothysCatalog from '../data/pothysCatalog.json';
import { WEAVE_ITEMS, WeaveItem, WeaveCategory } from '../data/weavesData';

export interface AdminProduct {
  id: string;
  sku: string;
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  submenuId?: string;
  submenuTitle?: string;
  price: string;
  rawPrice: number;
  discountPrice?: string;
  rawDiscountPrice?: number;
  stock: number;
  fabric: string;
  color: string;
  tags: string[];
  description: string;
  status: 'active' | 'hidden';
  isJustArrived: boolean;
  isFeatured: boolean;
  images: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  isMainMenu: boolean;
  badge?: string;
  order: number;
  image?: string;
  activeProductsCount?: number;
}

export interface AdminSubmenu {
  id: string;
  categoryId: string; // e.g., 'bridal', 'kanjivaram'
  categoryName: string;
  title: string;
  subtitle: string;
  description: string;
  tag?: string;
  image: string;
  href: string;
  order: number;
}

export interface AdminCoupon {
  id: string;
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  minOrderValue: number;
  expiryDate: string;
  isActive: boolean;
  usageCount: number;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  type: 'low_stock' | 'order' | 'system';
  title: string;
  message: string;
  sku?: string;
  productId?: string;
  timestamp: string;
  read: boolean;
  severity: 'warning' | 'info' | 'success';
}

export interface AdminStoreData {
  products: AdminProduct[];
  categories: AdminCategory[];
  submenus: AdminSubmenu[];
  coupons: AdminCoupon[];
  notifications: AdminNotification[];
  settings: {
    storeName: string;
    currency: string;
    lowStockThreshold: number;
  };
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'admin_store.json');

// Default initial categories identical to the header navigation in Snehalayaa Silks
export const DEFAULT_MAIN_CATEGORIES: AdminCategory[] = [
  {
    id: 'just-arrived',
    name: 'JUST ARRIVED',
    slug: 'new-arrival',
    description: 'Latest fresh handloom releases from Master Weavers',
    isMainMenu: true,
    badge: 'NEW',
    order: 1,
    image: '/assets/images/new-arrivals/soft-periwinkle-blue-silver.webp',
  },
  {
    id: 'bridal',
    name: 'BRIDAL',
    slug: 'bridal',
    description: 'Maharani & Muhurtham pure bridal silks with 24K tested gold zari',
    isMainMenu: true,
    order: 2,
    image: '/assets/images/categories/bridal-collection.jpg',
  },
  {
    id: 'kanjivaram',
    name: 'KANJIVARAM',
    slug: 'kanjivaram',
    description: 'Authentic Kanchipuram Korvai handloom silks with temple spires',
    isMainMenu: true,
    order: 3,
    image: '/assets/images/categories/kanchipuram-silks.jpg',
  },
  {
    id: 'soft-silk',
    name: 'SOFT SILK',
    slug: 'soft-silk',
    description: 'Featherweight pure mulberry silks with lightweight drape & festive borders',
    isMainMenu: true,
    order: 4,
    image: '/assets/images/categories/soft-silk-sarees.jpg',
  },
  {
    id: 'banaras',
    name: 'BANARAS',
    slug: 'banaras',
    description: 'Authentic Kadwa floral jaal and katan brocades from Varanasi',
    isMainMenu: true,
    order: 5,
    image: '/assets/images/categories/banarasi-brocade.jpg',
  },
  {
    id: 'tussars',
    name: 'TUSSARS',
    slug: 'tussars',
    description: 'Wild textured organic tussar silks with artisanal prints & embroidery',
    isMainMenu: true,
    order: 6,
    image: '/assets/images/categories/tussar-silk.jpg',
  },
  {
    id: 'cotton',
    name: 'COTTON',
    slug: 'cotton',
    description: 'Handspun pure combed cotton sarees with fine zari borders',
    isMainMenu: true,
    order: 7,
    image: '/assets/images/categories/cotton-sarees.jpg',
  },
  {
    id: 'silk-cotton',
    name: 'SILK COTTON',
    slug: 'silk-cotton',
    description: 'Comfortable and breathable blends woven by master artisans',
    isMainMenu: true,
    order: 8,
    image: '/assets/images/categories/vasi-madi-silk.jpg',
  },
  {
    id: 'other-silks',
    name: 'OTHER SILKS',
    slug: 'other-silks',
    description: 'Pochampally Ikat, Chettinad, Patola and regional heirloom weaves',
    isMainMenu: true,
    order: 9,
    image: '/assets/images/categories/pochampally-ikat.jpg',
  },
];

// Initialize default submenus derived from weavesData.ts
export const DEFAULT_SUBMENUS: AdminSubmenu[] = WEAVE_ITEMS.map((item, index) => ({
  id: item.id,
  categoryId: item.category,
  categoryName: item.categoryLabel || item.category,
  title: item.title,
  subtitle: item.subtitle,
  description: item.description || item.subtitle,
  tag: item.tag || 'COLLECTION',
  image: item.image,
  href: item.href,
  order: index + 1,
}));

// Default seed coupons
export const DEFAULT_COUPONS: AdminCoupon[] = [
  {
    id: 'coup-1',
    code: 'SNEHA10',
    type: 'percentage',
    value: 10,
    minOrderValue: 10000,
    expiryDate: '2026-12-31',
    isActive: true,
    usageCount: 42,
    createdAt: '2026-01-01',
  },
  {
    id: 'coup-2',
    code: 'ROYAL5000',
    type: 'flat',
    value: 5000,
    minOrderValue: 50000,
    expiryDate: '2026-11-30',
    isActive: true,
    usageCount: 18,
    createdAt: '2026-02-15',
  },
  {
    id: 'coup-3',
    code: 'BRIDAL2026',
    type: 'percentage',
    value: 15,
    minOrderValue: 35000,
    expiryDate: '2026-12-15',
    isActive: true,
    usageCount: 29,
    createdAt: '2026-03-01',
  },
  {
    id: 'coup-4',
    code: 'FESTIVE20',
    type: 'percentage',
    value: 20,
    minOrderValue: 25000,
    expiryDate: '2026-10-31',
    isActive: false,
    usageCount: 65,
    createdAt: '2026-01-10',
  },
];

// Seed initial products from Pothys extracted catalog
function generateSeedProducts(): AdminProduct[] {
  const seedList: AdminProduct[] = [];

  (pothysCatalog.products || []).slice(0, 40).forEach((p: any, idx: number) => {
    const rawPrice = Number(p.price) || 4999;
    const catName = (p.category || 'SAREES').toUpperCase();
    const catSlug = p.collectionHandle || 'sarees';
    const stockMap = [2, 12, 1, 8, 3, 15, 0, 9, 2, 14, 5, 20, 1, 7, 11];
    const stock = stockMap[idx % stockMap.length];
    const title = p.name || 'Pothys Product';
    const slug = p.handle || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    seedList.push({
      id: p.id || `prod-${idx + 1}`,
      sku: p.sku || `POT-${catSlug.slice(0, 3).toUpperCase()}-${String(1000 + idx)}`,
      title,
      slug,
      category: catName,
      categorySlug: catSlug,
      price: `₹${rawPrice.toLocaleString('en-IN')}`,
      rawPrice,
      discountPrice: p.compareAtPrice ? `₹${Math.round(p.compareAtPrice).toLocaleString('en-IN')}` : undefined,
      rawDiscountPrice: p.compareAtPrice ? Math.round(p.compareAtPrice) : undefined,
      stock,
      fabric: catName.includes('COTTON') ? 'Pure Handloom Cotton' : 'Pure Silk / Heritage Craft',
      color: 'Heritage Palette',
      tags: p.tags && p.tags.length > 0 ? p.tags : ['Pothys Heritage', p.category || 'Collection'],
      description: p.description || 'Authentic heritage attire crafted by Pothys.',
      status: stock > 0 ? 'active' : 'hidden',
      isJustArrived: idx < 6,
      isFeatured: idx % 4 === 0,
      images: p.images && p.images.length > 0 ? p.images : [p.image].filter(Boolean),
      createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    });
  });

  return seedList;
}

// Initial notifications
function generateInitialNotifications(products: AdminProduct[]): AdminNotification[] {
  const lowStockProds = products.filter((p) => !p.deletedAt && p.stock <= 3 && p.stock > 0);
  const notifs: AdminNotification[] = [];

  lowStockProds.slice(0, 3).forEach((p, idx) => {
    notifs.push({
      id: `notif-stock-${p.id}`,
      type: 'low_stock',
      title: `Critical Low Stock Alert (${p.stock} left)`,
      message: `${p.title} [${p.sku}] inventory has dropped to ${p.stock} units. Immediate re-order recommended.`,
      sku: p.sku,
      productId: p.id,
      timestamp: new Date(Date.now() - (idx + 1) * 3600000).toISOString(),
      read: false,
      severity: 'warning',
    });
  });

  notifs.push(
    {
      id: 'notif-order-1',
      type: 'order',
      title: 'New High-Value Bridal Order #SH-9841',
      message: 'Mrs. Priyadarshini K. placed an order for Maharani Bridal Silk (₹48,500). Payment verified via Razorpay.',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      read: false,
      severity: 'success',
    },
    {
      id: 'notif-sys-1',
      type: 'system',
      title: 'Silk Mark India Certification Verified',
      message: 'All 35 pure silk SKUs successfully synced and verified with Silk Mark Organization database.',
      timestamp: new Date(Date.now() - 14400000).toISOString(),
      read: true,
      severity: 'info',
    }
  );

  return notifs;
}

// In-memory cache
let cachedStore: AdminStoreData | null = null;

export function getAdminStore(): AdminStoreData {
  if (cachedStore) return cachedStore;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      cachedStore = JSON.parse(raw);
      if (cachedStore) {
        let needsPersist = false;
        if (!cachedStore.submenus || cachedStore.submenus.length === 0) {
          cachedStore.submenus = DEFAULT_SUBMENUS;
          needsPersist = true;
        }
        if (!cachedStore.categories || cachedStore.categories.length === 0) {
          cachedStore.categories = DEFAULT_MAIN_CATEGORIES;
          needsPersist = true;
        }

        // Auto-heal any broken image paths in categories or submenus
        const fixMap: Record<string, string> = {
          '/assets/images/categories/soft-silks.jpg': '/assets/images/categories/soft-silk-sarees.jpg',
          '/assets/images/categories/banarasi-silk.jpg': '/assets/images/categories/banarasi-brocade.jpg',
          '/assets/images/categories/tussar-silks.jpg': '/assets/images/categories/tussar-silk.jpg',
          '/assets/images/categories/silk-cotton.jpg': '/assets/images/categories/vasi-madi-silk.jpg',
          '/assets/images/categories/ikat-pochampally.jpg': '/assets/images/categories/pochampally-ikat.jpg',
        };

        if (cachedStore.categories) {
          cachedStore.categories.forEach((cat) => {
            if (cat.image && fixMap[cat.image]) {
              cat.image = fixMap[cat.image];
              needsPersist = true;
            }
          });
        }
        if (cachedStore.submenus) {
          cachedStore.submenus.forEach((sub) => {
            if (sub.image && fixMap[sub.image]) {
              sub.image = fixMap[sub.image];
              needsPersist = true;
            }
          });
        }

        if (needsPersist) {
          saveAdminStore(cachedStore);
        }
        return cachedStore;
      }
    }
  } catch (err) {
    console.error('Failed to read admin store from disk, generating defaults:', err);
  }

  // Generate initial data
  const products = generateSeedProducts();
  const notifications = generateInitialNotifications(products);

  const initialStore: AdminStoreData = {
    products,
    categories: DEFAULT_MAIN_CATEGORIES,
    submenus: DEFAULT_SUBMENUS,
    coupons: DEFAULT_COUPONS,
    notifications,
    settings: {
      storeName: 'Snehalayaa Silks Flagship',
      currency: 'INR (₹)',
      lowStockThreshold: 3,
    },
  };

  saveAdminStore(initialStore);
  cachedStore = initialStore;
  return initialStore;
}

export function getAllWeaveSubmenus(): WeaveItem[] {
  const store = getAdminStore();
  const submenus = store.submenus && store.submenus.length > 0 ? store.submenus : DEFAULT_SUBMENUS;

  return submenus.map((s, idx) => {
    let cat = s.categoryId ? s.categoryId.toLowerCase().trim() : 'bridal';
    if (cat === 'bridal' || cat.includes('wedding')) cat = 'bridal';
    else if (cat === 'kanchipuram' || cat === 'kanjivaram') cat = 'kanjivaram';
    else if (cat === 'soft-silk' || cat.includes('soft-silk') || cat.includes('soft_silk')) cat = 'soft-silk';
    else if (cat === 'banaras' || cat.includes('banarasi')) cat = 'banaras';
    else if (cat === 'tussar' || cat === 'tussars' || cat.includes('tussar')) cat = 'tussars';
    else if (cat === 'silk-cotton' || cat.includes('silk-cotton') || cat.includes('silk_cotton')) cat = 'silk-cotton';
    else if (cat === 'cotton' || cat.includes('cotton')) cat = 'cotton';
    else if (cat === 'other-silks' || cat.includes('other')) cat = 'other-silks';

    const parentCat = store.categories.find(
      (c) => c.slug === s.categoryId || c.id === s.categoryId
    );
    const categoryLabel = parentCat ? parentCat.name : (s.categoryName || cat.toUpperCase());
    const finalHref = s.href && s.href.startsWith('/') ? s.href : `/collections/${s.id}`;

    return {
      id: s.id,
      number: String(idx + 1).padStart(2, '0'),
      title: s.title,
      subtitle: s.subtitle || 'Heirloom Handloom Craft',
      category: cat as WeaveCategory,
      categoryLabel,
      tag: s.tag || 'HEIRLOOM',
      image: s.image || '/assets/images/categories/bridal-collection.jpg',
      href: finalHref,
      searchFilterKey: `${s.title} ${s.subtitle || ''} ${categoryLabel}`.toLowerCase(),
      description: s.description || 'Authentic handcrafted pure silk saree from Snehalayaa Silks.',
    };
  });
}

export function saveAdminStore(data: AdminStoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    cachedStore = data;
  } catch (err) {
    console.error('Failed to persist admin store to disk:', err);
  }
}

// Helper query functions
export function getActiveProducts(store?: AdminStoreData): AdminProduct[] {
  const s = store || getAdminStore();
  return s.products.filter((p) => !p.deletedAt);
}

export function getDashboardMetrics() {
  const store = getAdminStore();
  const activeProducts = getActiveProducts(store);
  const lowStockCount = activeProducts.filter((p) => p.stock <= store.settings.lowStockThreshold).length;
  const activeCouponsCount = store.coupons.filter((c) => c.isActive).length;

  return {
    cartItemsCount: 48, // Aggregated active cart sessions
    wishlistCount: 156, // Total items wishlisted
    productsCount: activeProducts.length,
    categoriesCount: store.categories.length,
    activeDiscountsCount: activeCouponsCount,
    totalCustomersCount: 1840,
    lowStockCount,
    recentInventory: activeProducts.slice(0, 5),
    recentNotifications: store.notifications.slice(0, 5),
  };
}
