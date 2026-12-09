import React from 'react';
import type { Metadata } from 'next';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { getDetailedProduct, getAllProducts } from '@/data/catalog';
import { getAdminProductAsDetailed } from '@/lib/productLookup';

interface Props {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  const products = getAllProducts();
  // Keep generated path segments within Windows MAX_PATH (260) & Linux filename (255) limits
  return products
    .filter((p) => p.id.length <= 150)
    .map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getDetailedProduct(id) || getAdminProductAsDetailed(id);
  if (!product) {
    return {
      title: 'Handloom Saree — Snehalayaa Silks',
      description: 'Authentic pure silk saree handcrafted by master weavers of Snehalayaa Silks.',
    };
  }
  return {
    title: `${product.title} — Snehalayaa Silks`,
    description: product.description || `Explore ${product.title} in pure mulberry silk with certified Silk Mark.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getDetailedProduct(id) || getAdminProductAsDetailed(id);
  return <ProductDetailView id={id} initialProduct={product} />;
}
