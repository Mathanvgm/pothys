import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MensRunwayClient } from '@/components/MensRunwayClient';

export const metadata: Metadata = {
  title: 'Pothys Men’s Runway — Try the Look',
  description: 'Explore six curated Pothys men’s looks on our interactive 3D runway.',
};

export default function MensProductRunwayPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#151413]">
      <Header />
      <main className="flex-grow">
        <MensRunwayClient />
      </main>
      <Footer />
    </div>
  );
}
