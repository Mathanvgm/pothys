'use client';

import React from 'react';
import pothysAssets from '@/data/pothysAssets.json';
import { PothysVideoRibbon } from '@/components/PothysVideoRibbon';
import { PothysSeasonalScrollHero } from '@/components/PothysSeasonalScrollHero';

export const PothysMediaShowcase: React.FC = () => {
  const videos: string[] = pothysAssets.videos || [];
  const rawBanners: string[] = pothysAssets.banners || [];
  const banners = React.useMemo(() => {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const url of rawBanners) {
      const lower = url.toLowerCase();
      if (
        lower.includes('favicon') ||
        lower.includes('pothys-logo') ||
        lower.includes('preview_images')
      ) {
        continue;
      }
      const base = url.split('?')[0];
      if (seen.has(base)) continue;
      seen.add(base);
      unique.push(base);
    }
    return unique;
  }, [rawBanners]);

  if (videos.length === 0 && banners.length === 0) return null;

  return (
    <section className="bg-white border-y border-[#E8E2DA]">
      {/* Pothys Campaign Video Reel — 3D Scroll Video Ribbon */}
      {videos.length > 0 && <PothysVideoRibbon videos={videos} />}

      {/* Pothys Editorial Banners — Scroll-Driven Container & Truck Showcase */}
      {banners.length > 0 && <PothysSeasonalScrollHero banners={banners} />}
    </section>
  );
};
