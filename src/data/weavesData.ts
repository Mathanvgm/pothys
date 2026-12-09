import pothysCatalog from './pothysCatalog.json';

export interface WeaveItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  href: string;
  image: string;
  count?: number;
  categoryLabel?: string;
  tag?: string;
  description?: string;
  number?: string;
  searchFilterKey?: string;
}

export type WeaveCategory = string;

export const WEAVE_ITEMS: WeaveItem[] = (pothysCatalog.collections || []).map((c: any) => ({
  id: c.handle,
  title: c.name,
  subtitle: c.description || `Explore ${c.name}`,
  category: c.name.toUpperCase(),
  href: `/collections/${c.handle}`,
  image: c.image || '',
  count: c.productsCount || 0,
}));
