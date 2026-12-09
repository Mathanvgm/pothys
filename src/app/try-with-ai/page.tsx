import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { TryWithAiClient } from './TryWithAiClient';

export const metadata: Metadata = {
  title: 'Try with AI — 360° Saree Preview | Snehalayaa Silks',
  description: '360° interactive saree preview with AR room view and personal photo upload.',
};

export default function TryWithAiPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5]" />}>
      <TryWithAiClient />
    </Suspense>
  );
}
