import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CollectionProductsView } from '@/components/collections/CollectionProductsView';
import {
  getAllCollections,
  getCollectionByHandle,
  getProductsByCollection,
} from '@/data/catalog';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCollections().map((c) => ({ slug: c.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = getCollectionByHandle(slug);
  return {
    title: col ? `${col.name} — Pothys Heritage` : `${slug} — Pothys Heritage`,
    description: col?.description || 'Explore curated silk sarees, women’s, men’s, and kids collections.',
  };
}

export default async function CollectionDetailPage({ params }: Props) {
  const { slug } = await params;
  const col = getCollectionByHandle(slug);
  const products = getProductsByCollection(slug);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151413]">
      <Header />
      <main className="flex-grow">
        <CollectionProductsView
          collectionTitle={col?.name || slug.replace(/-/g, ' ').toUpperCase()}
          categoryLabel={col?.name || 'POTHYS COLLECTION'}
          categorySlug={slug}
          subtitle={
            col?.description ||
            'Authentic Pothys heritage weaves, ethnic wear, and contemporary collections.'
          }
          description={
            col?.description ||
            'Explore curated pieces from the Pothys archive.'
          }
          heroImage={col?.image || products[0]?.image || ''}
          products={products}
        />
      </main>
      <Footer />
    </div>
  );
}
