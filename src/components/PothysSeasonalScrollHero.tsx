'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { assetPath } from '@/lib/assetPath';

interface PothysSeasonalScrollHeroProps {
  banners: string[];
}

const CLIP_1080P =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/409763c0-95f4-49d3-a601-dc564d55072b.mp4';
const CLIP_720P =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/b3718419-7a0a-478d-bfb0-0ff8bef7f3f7.mp4';
const POSTER_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/2307e4bf-be39-42b4-b579-e168aeccabf0.jpg';

const BANNER_META = [
  {
    tag: 'BRIDAL EDITION',
    title: 'BRIDAL SILK\nCAMPAIGN',
    desc: 'Signature Samudrika and Parampara bridal weaves crafted with pure 24K gold zari.',
  },
  {
    tag: 'HERITAGE LOOM',
    title: 'KANCHIPURAM\nTEMPLE EDIT',
    desc: 'Authentic korvai borders and heirloom mulberry silk woven by master artisans.',
  },
  {
    tag: 'CELEBRATION',
    title: 'FESTIVE DRAPES\n& SILKS',
    desc: 'Luminous celebratory palettes curated for weddings, muhurthams, and auspicious occasions.',
  },
  {
    tag: 'LIGHTWEIGHT WEAVE',
    title: 'CONTEMPORARY\nHANDLOOM',
    desc: 'Lightweight soft silks and tussars blending heritage motifs with effortless drape.',
  },
  {
    tag: 'COLLECTOR SERIES',
    title: 'ROYAL ZARI\nARCHIVES',
    desc: 'Collector-grade weaves celebrating centuries of Tamil Nadu handloom mastery.',
  },
  {
    tag: 'CURATED CATALOG',
    title: 'SEASONAL\nSHOWCASE',
    desc: 'Discover 376 curated Pothys collections across pure silks, ethnic wear, and menswear.',
  },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const PothysSeasonalScrollHero: React.FC<PothysSeasonalScrollHeroProps> = ({ banners }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lettersRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const containerBannerRef = useRef<HTMLDivElement>(null);
  const stackBannerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const items = banners.slice(0, 6);

  useEffect(() => {
    const track = trackRef.current;
    const scene = sceneRef.current;
    const video = videoRef.current;
    const letters = lettersRef.current;
    const strip = stripRef.current;
    if (!track || !scene || !video || !letters || !strip) return;

    const A = 2.4;
    let B = 2.5;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let clipTop = 0;
    let clipHeight = vh;
    let clipLeft = 0;
    let clipWidth = vw;
    let edgePx = vh * 0.448;
    let stripWidth = strip.scrollWidth;
    let lettersWidth = letters.scrollWidth;

    const chooseSource = () => {
      const targetSrc = vw <= 900 ? CLIP_720P : CLIP_1080P;
      if (video.getAttribute('data-src') !== targetSrc) {
        video.setAttribute('data-src', targetSrc);
        video.src = targetSrc;
        video.load();
      }
    };

    const layout = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const isPhone = vw < 768 || vw <= vh;
      const u = isPhone
        ? Math.min(vw / 430, 1.4)
        : Math.min(vw / 1440, vh / 960);

      scene.style.setProperty('--u', `${u}px`);
      chooseSource();

      if (isPhone) {
        clipWidth = vw * 1.55;
        clipHeight = clipWidth * (1080 / 1920);
        clipLeft = vw * 0.5 - clipWidth * 0.4;
        edgePx = vh * 0.36;
        clipTop = edgePx - 0.448 * clipHeight;
      } else {
        const scale = Math.max(vw / 1920, vh / 1080);
        clipWidth = 1920 * scale;
        clipHeight = 1080 * scale;
        clipLeft = (vw - clipWidth) / 2;
        clipTop = (vh - clipHeight) / 2;
        edgePx = clipTop + 0.448 * clipHeight;
      }

      video.style.width = `${clipWidth}px`;
      video.style.height = `${clipHeight}px`;
      video.style.left = `${clipLeft}px`;
      video.style.top = `${clipTop}px`;

      scene.style.setProperty('--edge-px', `${edgePx}px`);
      scene.style.setProperty('--clip-left', `${clipLeft}px`);
      scene.style.setProperty('--clip-w', `${clipWidth}px`);
      scene.style.setProperty('--clip-top', `${clipTop}px`);
      scene.style.setProperty('--clip-h', `${clipHeight}px`);

      stripWidth = strip.scrollWidth;
      lettersWidth = letters.scrollWidth;
      B = ((stripWidth + 0.45 * vw) / vw) * 1.1;
      track.style.height = `${(1 + A + B) * vh}px`;
    };

    layout();
    window.addEventListener('resize', layout);

    let cur = 0;
    let targetTime = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let smoothSpeed = 0;
    let rafId = 0;

    const trySeek = () => {
      if (!video.duration || Number.isNaN(video.duration)) return;
      if (!video.seeking && Math.abs(video.currentTime - cur) > 1 / 60) {
        video.currentTime = cur;
      }
    };

    const onSeeked = () => {
      trySeek();
    };
    video.addEventListener('seeked', onSeeked);

    const tick = (now: number) => {
      const dt = Math.max(1, now - lastTime);
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      lastTime = now;

      const rawSpeed = Math.min(99, (dy / dt / 32) * 16);
      smoothSpeed += (rawSpeed - smoothSpeed) * 0.15;

      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, track.offsetHeight - vh);
      const localY = Math.max(0, -rect.top);
      const totalProgress = clamp(localY / totalScrollable);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${totalProgress})`;
      }

      const q = clamp(localY / (A * vh));
      const dur = video.duration && !Number.isNaN(video.duration) ? video.duration : 4.04;
      targetTime = q * Math.max(0, dur - 1 / 48);
      cur += (targetTime - cur) * 0.2;
      trySeek();

      const settled = q >= 0.94 ? 1 : 0;
      scene.style.setProperty('--ph', String(settled));

      if (phaseRef.current) {
        phaseRef.current.textContent =
          q < 0.35
            ? '01 / DISPATCHING OFFER'
            : q < 0.94
              ? '02 / LOADING CAMPAIGN'
              : '03 / SEASONAL GALLERY';
      }

      if (speedRef.current) {
        const kmh = String(Math.min(99, Math.round(smoothSpeed))).padStart(2, '0');
        speedRef.current.textContent = `${kmh} KM/H`;
      }

      // Stacked containers on the right (Phase 1): paste Pothys logo centered on each real container
      const stackOpacity = 1 - clamp((q - 0.14) / 0.12);
      const stackBoxes = [
        { left: 62.1, top: 44.5, width: 12.0, height: 15.5 },
        { left: 62.1, top: 60.2, width: 12.0, height: 22.5 },
        { left: 74.4, top: 60.2, width: 12.0, height: 22.5 },
      ];
      for (let i = 0; i < stackBoxes.length; i++) {
        const sEl = stackBannerRefs.current[i];
        if (!sEl) continue;
        const b = stackBoxes[i];
        sEl.style.left = `calc(var(--clip-left, 0px) + var(--clip-w, 100vw) * ${(b.left / 100).toFixed(4)})`;
        sEl.style.top = `calc(var(--clip-top, 0px) + var(--clip-h, 100vh) * ${(b.top / 100).toFixed(4)})`;
        sEl.style.width = `calc(var(--clip-w, 100vw) * ${(b.width / 100).toFixed(4)})`;
        sEl.style.height = `calc(var(--clip-h, 100vh) * ${(b.height / 100).toFixed(4)})`;
        sEl.style.opacity = String(stackOpacity);
      }

      if (containerBannerRef.current) {
        const el = containerBannerRef.current;
        let leftPct = 16.5;
        let topPct = 24.2;
        let widthPct = 39.3;
        let heightPct = 14.4;
        let op = 0;

        if (q < 0.28) {
          // Phase 1: lifted container directly under the spreader on the right
          const tTurn = clamp((q - 0.16) / 0.12);
          leftPct = 53.8 - tTurn * 4;
          topPct = 21.5;
          widthPct = 12.2;
          heightPct = 31.5;
          op = 1 - tTurn;
        } else if (q < 0.40) {
          op = 0;
        } else if (q < 0.74) {
          // Phase 2: wide blue container held by spreader & lowering onto truck trailer
          const tIn = clamp((q - 0.40) / 0.08);
          const tLower = clamp((q - 0.56) / 0.18);
          leftPct = 12.3;
          topPct = 21.5 + tLower * 22.0;
          widthPct = 58.0;
          heightPct = 27.0;
          op = tIn;
        } else {
          // Phase 3: camera pulls back to settled truck container
          const tPull = clamp((q - 0.74) / 0.18);
          const easePull = tPull * tPull * (3 - 2 * tPull);
          leftPct = 12.3 + (16.5 - 12.3) * easePull;
          topPct = 43.5 + (24.2 - 43.5) * easePull;
          widthPct = 58.0 + (39.3 - 58.0) * easePull;
          heightPct = 27.0 + (14.4 - 27.0) * easePull;
          op = 1;
        }

        el.style.left = `calc(var(--clip-left, 0px) + var(--clip-w, 100vw) * ${(leftPct / 100).toFixed(4)})`;
        el.style.top = `calc(var(--clip-top, 0px) + var(--clip-h, 100vh) * ${(topPct / 100).toFixed(4)})`;
        el.style.width = `calc(var(--clip-w, 100vw) * ${(widthPct / 100).toFixed(4)})`;
        el.style.height = `calc(var(--clip-h, 100vh) * ${(heightPct / 100).toFixed(4)})`;
        el.style.opacity = String(op);
      }

      const r = clamp((localY - A * vh) / (B * vh));
      const stripX = vw - r * (stripWidth + 0.45 * vw);
      const lettersX = vw - r * (lettersWidth + vw);

      strip.style.transform = `translate3d(${stripX}px, 0, 0)`;
      letters.style.transform = `translate3d(${lettersX}px, 0, 0)`;

      for (let i = 0; i < cardRefs.current.length; i++) {
        const cardEl = cardRefs.current[i];
        const textEl = cardTextRefs.current[i];
        if (!cardEl || !textEl) continue;
        const cardLeft = cardEl.getBoundingClientRect().left;
        const s = clamp((0.98 - cardLeft / vw) / 0.3, -0.4, 1.6) * 100;
        textEl.style.setProperty('--s1', `${s - 34}%`);
        textEl.style.setProperty('--s2', `${s - 6}%`);
        textEl.style.setProperty('--s3', `${s + 26}%`);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', layout);
      video.removeEventListener('seeked', onSeeked);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div ref={trackRef} className="pothys-kv-track relative w-full bg-white">
      <style>{`
        .pothys-kv-scene {
          --u: 1px;
          --edge-px: 44.8vh;
          --ph: 0;
          background: linear-gradient(to bottom, #ffffff var(--edge-px), #11100f var(--edge-px));
        }
        .pothys-kv-letters {
          font-family: 'Anton', sans-serif;
          font-size: calc(330 * var(--u));
          line-height: 0.8;
          color: #ece8e1;
          white-space: nowrap;
          mix-blend-mode: darken;
          bottom: calc(100% - var(--edge-px));
          will-change: transform;
        }
        .pothys-kv-band {
          top: var(--edge-px);
          bottom: 0;
          opacity: var(--ph);
          border-top: 1px solid rgba(212, 175, 55, 0.35);
          background: radial-gradient(120% 90% at 50% 0%, rgba(122, 28, 36, 0.14) 0%, rgba(17, 16, 15, 0) 60%);
          transition: opacity 0.35s ease;
        }
        .pothys-kv-strip {
          top: calc(46 * var(--u));
          gap: calc(88 * var(--u));
          will-change: transform;
        }
        .pothys-kv-lead {
          gap: calc(56 * var(--u));
          padding-left: calc(52 * var(--u));
        }
        .pothys-kv-headline {
          font-family: 'Anton', sans-serif;
          font-size: calc(64 * var(--u));
          line-height: 0.96;
          color: #faf8f5;
        }
        .pothys-kv-paras {
          width: calc(270 * var(--u));
          font-family: 'Archivo', sans-serif;
          font-size: calc(12.5 * var(--u));
          line-height: 1.5;
          color: rgba(250, 248, 245, 0.68);
        }
        .pothys-kv-card {
          width: calc(330 * var(--u));
          padding: 0 calc(28 * var(--u));
          border-left: 1px solid rgba(212, 175, 55, 0.16);
          flex-shrink: 0;
        }
        .pothys-kv-card:first-of-type {
          border-left: 0;
        }
        .pothys-kv-card-text {
          --s1: -74%;
          --s2: -46%;
          --s3: -14%;
          background-image: linear-gradient(
            90deg,
            #faf8f5 var(--s1),
            #d4af37 var(--s2),
            transparent var(--s3)
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .pothys-kv-card-title {
          font-family: 'Anton', sans-serif;
          font-size: calc(26 * var(--u));
          line-height: 1.02;
          white-space: pre-line;
        }
        .pothys-kv-card-body {
          font-family: 'Archivo', sans-serif;
          font-size: calc(12.2 * var(--u));
          line-height: 1.45;
        }
        .pothys-kv-dock {
          bottom: 0;
          padding-top: calc(20 * var(--u));
          padding-bottom: calc(24 * var(--u));
          background: linear-gradient(to top, #11100f 55%, rgba(17, 16, 15, 0) 100%);
          opacity: var(--ph);
          transform: translateY(calc((1 - var(--ph)) * 20px));
          transition: opacity 0.45s ease, transform 0.45s ease;
        }
        .pothys-kv-container-wrap {
          pointer-events: none;
        }
        @media (max-width: 767px), (orientation: portrait) {
          .pothys-kv-letters {
            font-size: calc(180 * var(--u));
          }
          .pothys-kv-strip {
            top: calc(24 * var(--u));
            gap: calc(40 * var(--u));
            padding-left: 20px;
          }
          .pothys-kv-lead {
            flex-direction: column;
            gap: calc(14 * var(--u));
            padding-left: 0;
          }
          .pothys-kv-headline {
            font-size: calc(36 * var(--u));
          }
          .pothys-kv-paras {
            width: calc(290 * var(--u));
            font-size: calc(12 * var(--u));
          }
          .pothys-kv-card {
            width: calc(250 * var(--u));
            padding: 0 calc(16 * var(--u));
          }
          .pothys-kv-card-body {
            font-size: calc(12 * var(--u));
          }
          .pothys-kv-container-wrap {
            display: none;
          }
        }
      `}</style>

      <div ref={sceneRef} className="pothys-kv-scene sticky top-0 w-full h-[100lvh] overflow-hidden">
        {/* Top scroll progress hairline */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#151413]/10 z-20">
          <div
            ref={progressBarRef}
            className="h-full bg-[#7A1C24] origin-left scale-x-0"
          />
        </div>

        {/* Luxury Editorial Header Bar */}
        <div className="absolute left-5 sm:left-10 right-5 sm:right-10 top-5 sm:top-6 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#7A1C24]/30 bg-[#FAF8F5] text-[#7A1C24] text-[10px] font-semibold">
              ✦
            </span>
            <div>
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C24]">
                Official Campaign Banners
              </div>
              <span
                ref={phaseRef}
                className="block font-mono text-[10px] tracking-[0.14em] text-[#66625C] mt-0.5"
              >
                01 / DISPATCHING OFFER
              </span>
            </div>
          </div>

          <Link
            href="/collections"
            className="pointer-events-auto inline-flex items-center gap-1.5 text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#FAF8F5] bg-[#151413] hover:bg-[#7A1C24] rounded-full px-3 sm:px-5 py-1.5 sm:py-2 transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            Browse All 376 Collections →
          </Link>
        </div>

        {/* Layer 1: Scrubbed Reach-Stacker & Truck Video */}
        <video
          ref={videoRef}
          poster={POSTER_URL}
          muted
          playsInline
          preload="auto"
          className="absolute max-w-none pointer-events-none"
        />

        {/* Stacked containers on the right: Pothys logo pasted on each real container */}
        {[0, 1, 2].map((slotIdx) => (
          <div
            key={`stack-logo-${slotIdx}`}
            ref={(el) => {
              stackBannerRefs.current[slotIdx] = el;
            }}
            className="pothys-kv-container-wrap absolute flex items-center justify-center"
          >
            <div className="w-[74%] max-w-[120px] px-2 py-1 rounded-sm bg-[#FAF8F5]/95 border border-[#D4AF37]/60 shadow-sm flex items-center justify-center">
              <img
                src={assetPath('/images/pothys-logo.png')}
                alt="Pothys Heritage"
                className="w-full h-auto max-h-6 object-contain"
              />
            </div>
          </div>
        ))}

        {/* Lifted / loaded / settled container: Pothys logo pasted on the container */}
        <div
          ref={containerBannerRef}
          className="pothys-kv-container-wrap absolute flex items-center justify-center opacity-0"
        >
          <div className="w-[56%] max-w-[180px] px-3 py-1.5 rounded-sm bg-[#FAF8F5]/95 border border-[#D4AF37]/70 shadow-md flex items-center justify-center">
            <img
              src={assetPath('/images/pothys-logo.png')}
              alt="Pothys Heritage"
              className="w-full h-auto max-h-8 object-contain"
            />
          </div>
        </div>

        {/* Layer 2: Giant light-grey letters behind the truck */}
        <div
          ref={lettersRef}
          className="pothys-kv-letters absolute left-0 pointer-events-none select-none"
        >
          SEASONAL HIGHLIGHTS
        </div>

        {/* Layer 4: Obsidian Silk Band + Sliding Pothys Campaign Banner Strip */}
        <div className="pothys-kv-band absolute left-0 right-0 z-10 overflow-hidden">
          <div ref={stripRef} className="pothys-kv-strip absolute left-0 flex items-start text-white">
            {/* Lead Block */}
            <div className="pothys-kv-lead flex items-start shrink-0">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#D4AF37] font-mono text-[10px] tracking-[0.18em] uppercase mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  Pothys • Silk Mark Certified
                </div>
                <h2 className="pothys-kv-headline uppercase m-0 whitespace-nowrap">
                  SEASONAL
                  <br />
                  HIGHLIGHTS.
                  <br />
                  <span className="text-[#D4AF37]">OFFICIAL BANNERS.</span>
                </h2>
              </div>

              <div className="pothys-kv-paras space-y-4 pt-1">
                <p>
                  From bridal Kanchipuram silks to festive handloom drapes, explore Pothys’
                  official seasonal campaign banners curated for every celebration.
                </p>
                <p>
                  Each banner connects directly to our 376 heritage collections, crafted by master
                  weavers with Silk Mark certified purity.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 font-mono text-[10px] tracking-wider">
                  <div>
                    <div className="text-[#D4AF37] text-sm font-semibold">376</div>
                    <div className="text-white/50">COLLECTIONS</div>
                  </div>
                  <div>
                    <div className="text-[#D4AF37] text-sm font-semibold">100%</div>
                    <div className="text-white/50">PURE SILK</div>
                  </div>
                  <div>
                    <div className="text-[#D4AF37] text-sm font-semibold">06</div>
                    <div className="text-white/50">CAMPAIGNS</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Official Campaign Banner Cards */}
            {items.map((src, idx) => {
              const meta = BANNER_META[idx] || BANNER_META[0];
              return (
                <Link
                  key={`${src}-${idx}`}
                  href="/collections"
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="pothys-kv-card group block no-underline"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-white/50 mb-2.5">
                    <span className="text-[#D4AF37]">0{idx + 1} / {meta.tag}</span>
                    <span className="group-hover:text-[#D4AF37] transition-colors">EXPLORE →</span>
                  </div>

                  <div className="relative w-full aspect-[16/9] overflow-hidden rounded-sm border border-white/15 group-hover:border-[#D4AF37]/60 bg-black/50 mb-4 transition-colors">
                    <img
                      src={src}
                      alt={`Pothys Campaign Banner ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  </div>

                  <div
                    ref={(el) => {
                      cardTextRefs.current[idx] = el;
                    }}
                    className="pothys-kv-card-text"
                  >
                    <h3 className="pothys-kv-card-title uppercase mb-1.5">{meta.title}</h3>
                    <p className="pothys-kv-card-body">{meta.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom Dock: Speed Telemetry + Centered CTA Pill */}
          <div className="pothys-kv-dock absolute left-5 sm:left-10 right-5 sm:right-10 flex items-center justify-between pointer-events-none">
            <div
              ref={speedRef}
              className="hidden sm:block font-mono text-[10.5px] tracking-[0.16em] text-[#D4AF37]/80"
            >
              00 KM/H
            </div>

            <Link
              href="/collections"
              className="pointer-events-auto mx-auto sm:mx-0 inline-flex items-center gap-2.5 border border-[#D4AF37]/50 bg-[#11100F]/90 backdrop-blur-sm rounded-full px-4 sm:px-5 py-2 font-mono text-[9.5px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] text-[#FAF8F5] uppercase no-underline hover:bg-[#D4AF37] hover:text-[#11100F] transition-colors whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0" />
              <span className="sm:hidden">Explore All 376 Collections</span>
              <span className="hidden sm:inline">Seasonal Highlights — Explore All 376 Collections</span>
            </Link>

            <div className="hidden sm:block font-mono text-[10px] tracking-[0.16em] text-white/40 uppercase">
              SCROLL TO BROWSE →
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
