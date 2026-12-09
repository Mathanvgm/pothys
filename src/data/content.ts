import pothysCatalog from './pothysCatalog.json';

export interface NavLink {
  label: string;
  href: string;
  highlight?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Silk Sarees', href: '/collections/samudrika-pattu' },
  { label: 'Collections', href: '/collections' },
  { label: 'Women', href: '/collections/kurtis' },
  { label: "Men's Runway", href: '/mens-runway', highlight: true },
  { label: 'Kids', href: '/collections/girls-ethnic-wear' },
  { label: 'About', href: '/pages/about-us' },
  { label: 'Stores', href: '/pages/store-locator' },
];

export interface HeroSlideItem {
  image: string;
  title: string;
  tagline: string;
  cta: string;
  href: string;
  textPosition: 'right' | 'bottom-right' | 'left';
  alt: string;
  badge?: string;
}

const cols = pothysCatalog.collections || [];
const prods = pothysCatalog.products || [];

export const heroSlides: HeroSlideItem[] = [
  {
    image: cols[0]?.image || prods[0]?.image || '',
    title: 'Samudrika Pattu',
    tagline: 'Opulent bridal Kanchipuram silks crafted with grand zari work for timeless celebrations.',
    cta: 'Explore Samudrika',
    href: '/collections/samudrika-pattu',
    textPosition: 'right',
    alt: 'Samudrika Pattu Bridal Silk Sarees',
    badge: 'SIGNATURE BRIDAL',
  },
  {
    image: cols[1]?.image || prods[1]?.image || '',
    title: 'Parampara Pattu',
    tagline: 'Traditional heirloom weaves that carry cultural grace across generations.',
    cta: 'Shop Parampara',
    href: '/collections/parampara-pattu-silk-sarees',
    textPosition: 'bottom-right',
    alt: 'Parampara Pattu Silk Sarees',
    badge: 'HERITAGE WEAVE',
  },
  {
    image: cols[7]?.image || prods.find((p: any) => p.collectionHandle === 'mens-wear')?.image || '',
    title: "Men's Runway Edit",
    tagline: 'Step into our interactive 3D Runway experience & curated ethnic menswear.',
    cta: 'Try the Look',
    href: '/mens-runway',
    textPosition: 'left',
    alt: "Men's Runway & Ethnic Collection",
    badge: 'INTERACTIVE RUNWAY',
  },
];

export const HERO_SLIDES = heroSlides;

export interface CategoryItem {
  slug: string;
  label: string;
  image: string;
  accentColor: string;
  count?: number;
}

export const CATEGORIES: CategoryItem[] = cols.slice(0, 12).map((c: any, idx: number) => ({
  slug: c.handle,
  label: c.name,
  image: c.image || '',
  accentColor: idx % 2 === 0 ? '#7A1C24' : '#B89746',
  count: c.productsCount,
}));

export interface NewArrivalProduct {
  id: string;
  badge: 'NEW ARRIVAL' | 'MASTERPIECE' | 'HERITAGE HEIRLOOMS' | string;
  tag: string;
  eyebrow: string;
  title: string;
  description: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  emi: string;
  category: string;
  image: string;
  submenuId?: string;
  submenuTitle?: string;
  categorySlug?: string;
}

export const newArrivals: NewArrivalProduct[] = prods.slice(0, 16).map((p: any) => {
  const priceNum = Number(p.price) || 0;
  return {
    id: p.id,
    badge: priceNum > 25000 ? 'MASTERPIECE' : 'NEW ARRIVAL',
    tag: p.tags?.[0] || 'POTHYS',
    eyebrow: (p.category || 'COLLECTION').toUpperCase(),
    title: p.name,
    description: (p.description || `Authentic ${p.category} from Pothys.`).slice(0, 140),
    price: `₹${priceNum.toLocaleString('en-IN')}`,
    emi: `₹${Math.max(100, Math.round(priceNum / 12)).toLocaleString('en-IN')}/mo`,
    category: (p.category || 'ALL').toUpperCase(),
    image: p.image || '',
    categorySlug: p.collectionHandle,
  };
});

export const POTHYS_CONTACT = {
  brandName: 'Pothys Heritage',
  tagline: 'The Palace of Pure Silks & Traditional Attire',
  email: 'customercare@pothys.com',
  phone: '+91 44 2433 0123',
  address: '15, Nageswara Rao Road, T. Nagar, Chennai, Tamil Nadu 600017',
};
