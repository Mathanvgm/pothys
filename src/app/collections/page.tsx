import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getAllCollections } from '@/data/catalog';
import { StaggerGrid, StaggerItem, FloatCard, SectionHeader } from '@/components/motion/MotionPrimitives';

export const metadata = {
  title: 'All Collections — Pothys Heritage',
  description:
    'Browse all Pothys silk saree collections, women’s ethnic wear, men’s wear, and kids attire.',
};

export default function CollectionsPage() {
  const collections = getAllCollections();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#151413]">
      <Header />
      <main className="flex-grow max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-14 sm:py-20">
        <SectionHeader
          eyebrow="Pothys Archive"
          title="All Collections"
          subtitle="Explore our complete directory of pure silk sarees, women’s wear, men’s ethnic wear, and kids collections."
        />

        <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {collections.map((col) => (
            <StaggerItem key={col.handle}>
              <FloatCard>
                <Link
                  href={`/collections/${col.handle}`}
                  className="group block bg-white border border-[#E8E2DA] overflow-hidden"
                >
                  <div className="aspect-[4/5] bg-[#F3EFEA] overflow-hidden">
                    {col.image && (
                      <img
                        src={col.image}
                        alt={col.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-medium text-[#151413] truncate">{col.name}</h2>
                      <p className="text-[11px] text-[#66625C] mt-0.5">
                        {col.productsCount.toLocaleString()} items
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7A1C24] shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </FloatCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </main>
      <Footer />
    </div>
  );
}
