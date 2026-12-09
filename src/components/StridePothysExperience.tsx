'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Leaf, Sparkles, ShieldCheck, Award, Plus, X, Check, ArrowRight } from 'lucide-react';
import { getAllCollections, getAllProducts } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import type { NewArrivalProduct } from '@/data/content';

interface FlavourItem {
  idx: number;
  name: string;
  handle: string;
  color: string;
  image: string;
  tagline: string;
  specLines: [string, string][];
  product: NewArrivalProduct;
}

const PALETTE = ['#8E3B46', '#6D597A', '#7A5C1E', '#4F7A72', '#8E4438'];

const STEPS = [
  { num: '01', line1: 'PURE SILK,', line2: 'FIRST', cap1: 'Mulberry silk & tested zari.', cap2: 'Zero compromise.', angle: 0 },
  { num: '02', line1: 'HANDWOVEN,', line2: 'NOT MILL', cap1: 'Traditional pit-loom craft.', cap2: 'Silk Mark certified.', angle: 180 },
  { num: '03', line1: 'TIMELESS', line2: 'HERITAGE', cap1: 'Woven by master artisans.', cap2: 'Finished for celebrations.', angle: 360 },
  { num: '04', line1: 'POTHYS', line2: 'EDIT', cap1: 'Heirloom drape.', cap2: 'Enduring grace.', angle: 720 },
];

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;

function cubicBezierY(x: number, p1x: number, p1y: number, p2x: number, p2y: number): number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 5; i++) {
    const xt = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-5) break;
    t -= xt / dx;
  }
  t = clamp(t);
  return ((ay * t + by) * t + cy) * t;
}

export const StridePothysExperience: React.FC = () => {
  const { addToCart, formatPrice } = useStore();

  const items: FlavourItem[] = useMemo(() => {
    const cols = getAllCollections();
    const prods = getAllProducts();
    const handles = [
      'samudrika-pattu',
      'kurtis',
      'mens-wear',
      'girls-ethnic-wear',
      '1-year-3-year-kids-wear',
    ];
    const displayLabels = [
      'Pure Silk Sarees',
      "Women's Kurtis",
      "Men's Ethnic Wear",
      'Girls Ethnic Wear',
      'Kids Festive Wear',
    ];
    return handles.map((h, idx) => {
      const col = cols.find((c) => c.handle === h);
      const prod =
        prods.find((p) => p.categorySlug === h) ||
        prods[idx] || {
          id: h,
          badge: 'HERITAGE',
          tag: 'POTHYS',
          eyebrow: 'COLLECTION',
          title: displayLabels[idx],
          description: col?.description || 'Authentic Pothys heritage collection.',
          price: '₹4,990',
          emi: '₹415/mo',
          category: displayLabels[idx],
          image: col?.image || '',
          categorySlug: h,
        };
      return {
        idx,
        name: displayLabels[idx],
        handle: h,
        color: PALETTE[idx % PALETTE.length],
        image: prod.image || col?.image || '',
        tagline: col?.description || 'Woven in the timeless tradition of Pothys.',
        specLines: [
          ['Category', displayLabels[idx]],
          ['Brand', 'Pothys Heritage'],
          ['Craft', idx === 0 ? 'Kanchipuram Korvai Loom' : 'Tailored Festive Craft'],
          ['Quality', '100% Authentic Textile'],
          ['Origin', 'Tamil Nadu, India'],
        ],
        product: prod,
      };
    });
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const insideRef = useRef<HTMLElement>(null);
  const inBarRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rangeRef = useRef<HTMLElement>(null);

  const [activeIdx, setActiveIdx] = useState(1); // start on 02 Parampara
  const [displayIdx, setDisplayIdx] = useState(1);
  const [titlePhase, setTitlePhase] = useState<'in' | 'out'>('in');
  const [titleDir, setTitleDir] = useState<1 | -1>(1);
  const [autoplay, setAutoplay] = useState(true);
  const [step, setStep] = useState(0);
  const [stormQ, setStormQ] = useState(0);
  const stormQRef = useRef(0);
  const travellerRef = useRef<HTMLDivElement>(null);
  const travellerFrontRef = useRef<HTMLDivElement>(null);

  // Arc tween state refs
  const posRef = useRef(1);
  const targetRef = useRef(1);
  const tweenRef = useRef<{ from: number; to: number; start: number; dur: number } | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; pos0: number; v: number; lastX: number; lastT: number }>({
    active: false,
    startX: 0,
    pos0: 1,
    v: 0,
    lastX: 0,
    lastT: 0,
  });
  const lastInteractRef = useRef(Date.now());
  const flipTweenRef = useRef<{ from: number; to: number; start: number; dur: number } | null>(null);
  const stepRef = useRef(0);

  // Shop card tilt & squash
  const [tilts, setTilts] = useState<Record<number, { x: number; y: number }>>({});
  const [poked, setPoked] = useState<number | null>(null);

  // Section 4: Build 3-pack
  const [pack, setPack] = useState<(number | null)[]>([null, null, null]);
  const [packTouched, setPackTouched] = useState(false);
  const [glowColor, setGlowColor] = useState(PALETTE[3]);
  const [glowPulse, setGlowPulse] = useState(false);
  const [buyDone, setBuyDone] = useState(false);

  const activeItem = items[activeIdx] || items[0];
  const displayItem = items[displayIdx] || items[0];

  // Trigger feathered circle reveal & letter-rise title swap
  const triggerFlavourUI = (newIdx: number, dir: 1 | -1) => {
    setActiveIdx(newIdx);
    setTitleDir(dir);
    setTitlePhase('out');

    const newColor = items[newIdx]?.color || PALETTE[0];
    const rev = revealRef.current;
    const hero = heroRef.current;
    if (rev && hero) {
      const hr = hero.getBoundingClientRect();
      const cx = hr.width / 2;
      const cy = hr.height * 0.42;
      const maxR = 1.45 * Math.hypot(Math.max(cx, hr.width - cx), Math.max(cy, hr.height - cy));
      rev.style.background = newColor;
      const start = performance.now();
      const dur = 220;
      const stepMask = (now: number) => {
        const t = clamp((now - start) / dur);
        const e = cubicBezierY(t, 0.25, 0.75, 0.2, 1);
        const r = maxR * e;
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        rev.style.maskImage = mask;
        rev.style.webkitMaskImage = mask;
        if (t < 1) {
          requestAnimationFrame(stepMask);
        } else {
          document.documentElement.style.setProperty('--flav', newColor);
          rev.style.maskImage = 'none';
          rev.style.webkitMaskImage = 'none';
          rev.style.background = 'transparent';
        }
      };
      requestAnimationFrame(stepMask);
    } else {
      document.documentElement.style.setProperty('--flav', newColor);
    }

    window.setTimeout(() => {
      setDisplayIdx(newIdx);
      setTitlePhase('in');
    }, 100);
  };

  const goTo = (nextTarget: number) => {
    lastInteractRef.current = Date.now();
    const prevT = targetRef.current;
    targetRef.current = nextTarget;
    const diff = Math.abs(nextTarget - posRef.current);
    const dur = Math.max(200, 320 + Math.max(0, diff - 1) * 90);
    tweenRef.current = { from: posRef.current, to: nextTarget, start: performance.now(), dur };
    const nextMod = ((nextTarget % items.length) + items.length) % items.length;
    const prevMod = ((prevT % items.length) + items.length) % items.length;
    if (nextMod !== prevMod) {
      triggerFlavourUI(nextMod, nextTarget > prevT ? 1 : -1);
    }
  };

  // Init flavour CSS var
  useEffect(() => {
    document.documentElement.style.setProperty('--flav', items[1]?.color || PALETTE[1]);
  }, [items]);

  // Entrance sweep -2.6 -> 1
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setAutoplay(false);
      posRef.current = 1;
      targetRef.current = 1;
      return;
    }
    posRef.current = -2.6;
    targetRef.current = 1;
    tweenRef.current = { from: -2.6, to: 1, start: performance.now(), dur: 1700 };
  }, []);

  // Autoplay every 3200 ms
  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      if (document.hidden || dragRef.current.active) return;
      if (Date.now() - lastInteractRef.current < 3200) return;
      const hr = heroRef.current?.getBoundingClientRect();
      if (hr && hr.bottom > window.innerHeight * 0.6 && hr.top < window.innerHeight * 0.4) {
        goTo(targetRef.current + 1);
      }
    }, 400);
    return () => window.clearInterval(id);
  }, [autoplay]);

  // Main animation + scroll traveller loop
  useEffect(() => {
    let rafId = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      // 1. Arc pos tween
      if (tweenRef.current && !dragRef.current.active) {
        const tw = tweenRef.current;
        const t = clamp((now - tw.start) / tw.dur);
        const e = cubicBezierY(t, 0.25, 0.75, 0.2, 1);
        posRef.current = lerp(tw.from, tw.to, e);
        if (t >= 1) tweenRef.current = null;
      }

      // 2. Scroll progress for Section 2 (Inside) & Section 3 (Shop)
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const inEl = insideRef.current;
      const shopEl = shopRef.current;

      let p1 = 0;
      let p3 = 0;
      let q = 0;

      if (inEl) {
        const ir = inEl.getBoundingClientRect();
        p1 = clamp(1 - ir.top / vh);
        const p = clamp(-ir.top / Math.max(1, ir.height - vh));
        const newStep = Math.floor(Math.min(p, 0.759) / 0.19);
        q = clamp((p - 0.76) / 0.24);
        if (Math.abs(q - stormQRef.current) > 0.002) {
          stormQRef.current = q;
          setStormQ(q);
        }

        if (newStep !== stepRef.current) {
          stepRef.current = newStep;
          setStep(newStep);
          const toAngle = STEPS[newStep].angle;
          if (reduced) {
            flipTweenRef.current = null;
          } else {
            const curA = flipTweenRef.current
              ? lerp(
                  flipTweenRef.current.from,
                  flipTweenRef.current.to,
                  easeInOut(clamp((now - flipTweenRef.current.start) / flipTweenRef.current.dur))
                )
              : STEPS[Math.max(0, newStep - 1)]?.angle || 0;
            const halfTurns = clamp(Math.abs(toAngle - curA) / 180, 0.4, 2);
            flipTweenRef.current = {
              from: curA,
              to: toAngle,
              start: now,
              dur: 720 * halfTurns,
            };
          }
        }
      }

      if (shopEl) {
        const sr = shopEl.getBoundingClientRect();
        p3 = clamp((vh - sr.top) / (0.7 * vh));
      }

      let curFlip = STEPS[stepRef.current].angle;
      if (flipTweenRef.current) {
        const ft = flipTweenRef.current;
        const prog = clamp((now - ft.start) / ft.dur);
        curFlip = lerp(ft.from, ft.to, easeInOut(prog));
        if (prog >= 1) flipTweenRef.current = null;
      }
      const totalRy = curFlip + q * 720;

      // 3. Compute Traveller State A (hero) -> B (inside) -> C (shop card)
      const u = Math.min(vw / 1440, vh / 900);
      const hr = heroRef.current?.getBoundingClientRect();
      const heroCy = hr ? hr.top + hr.height * (vw < 820 ? 0.42 : 0.44) : vh * 0.44;
      const k = targetRef.current - posRef.current;
      const bobHero = reduced ? 0 : (0.5 * Math.sin((now / 4600) * Math.PI * 2 + 1.37 * targetRef.current) + 0.5) * 9 * u;
      const A = {
        x: vw / 2 + k * (vw < 820 ? 150 : 245 * u),
        y: heroCy + Math.abs(k) * 24 * u - bobHero,
        h: vw < 820 ? lerp(250, 190, clamp(Math.abs(k))) : lerp(400 * u, 310 * u, clamp(Math.abs(k))),
        rz: k * 4,
        ry: k * 16,
        rx: 0,
        op: hr && hr.bottom > 0 ? 1 : 0,
        shadow: 0.6,
      };

      const inRect = inBarRef.current?.getBoundingClientRect();
      const bobIn = reduced ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
      const B = inRect
        ? {
            x: inRect.left + inRect.width / 2,
            y: inRect.top + inRect.height / 2 + bobIn,
            h: inRect.height,
            rz: 14,
            ry: totalRy,
            rx: 0,
            op: 1,
            shadow: 1,
          }
        : A;

      const activeCardEl = cardRefs.current[activeIdx];
      const cardRect = activeCardEl?.getBoundingClientRect();
      const cardTilt = tilts[activeIdx] || { x: 0, y: 0 };
      const C = cardRect
        ? {
            x: cardRect.left + cardRect.width / 2,
            y: cardRect.top + cardRect.height / 2,
            h: cardRect.height,
            rz: 0,
            ry: Math.round(totalRy / 360) * 360 + cardTilt.x * 14,
            rx: -cardTilt.y * 14,
            op: cardRect.top < vh && cardRect.bottom > 0 ? 1 : 0,
            shadow: 0.7,
          }
        : B;

      let state = A;
      if (p1 > 0) {
        const e1 = easeInOut(p1);
        state = {
          x: lerp(A.x, B.x, e1),
          y: lerp(A.y, B.y, e1),
          h: lerp(A.h, B.h, e1),
          rz: lerp(A.rz, B.rz, e1),
          ry: lerp(A.ry, B.ry, e1),
          rx: lerp(A.rx, B.rx, e1),
          op: lerp(A.op, B.op, e1),
          shadow: lerp(A.shadow, B.shadow, e1),
        };
      }
      if (p3 > 0) {
        const e3 = easeInOut(p3);
        state = {
          x: lerp(state.x, C.x, e3),
          y: lerp(state.y, C.y, e3),
          h: lerp(state.h, C.h, e3),
          rz: lerp(state.rz, C.rz, e3),
          ry: lerp(state.ry, C.ry, e3),
          rx: lerp(state.rx, C.rx, e3),
          op: lerp(state.op, C.op, e3),
          shadow: lerp(state.shadow, C.shadow, e3),
        };
      }

      const tEl = travellerRef.current;
      if (tEl) {
        tEl.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) translate(-50%, -50%) perspective(1200px) rotateZ(${state.rz}deg) rotateY(${state.ry}deg) rotateX(${state.rx}deg)`;
        tEl.style.width = `${state.h * 0.48}px`;
        tEl.style.height = `${state.h}px`;
        tEl.style.opacity = String(state.op);
      }
      const fEl = travellerFrontRef.current;
      if (fEl) {
        fEl.style.boxShadow = `0 ${20 * state.shadow}px ${48 * state.shadow}px rgba(20,12,28,.42)`;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeIdx, tilts]);

  // Section 4 auto-fill when 30% in view
  useEffect(() => {
    const el = rangeRef.current;
    if (!el || packTouched) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !packTouched) {
          obs.disconnect();
          const f0 = activeIdx;
          const f1 = (activeIdx + 1) % items.length;
          const f2 = (activeIdx + 2) % items.length;
          setTimeout(() => setPack((p) => (p[0] === null ? [f0, p[1], p[2]] : p)), 250);
          setTimeout(() => setPack((p) => (p[1] === null ? [p[0], f1, p[2]] : p)), 410);
          setTimeout(() => setPack((p) => (p[2] === null ? [p[0], p[1], f2] : p)), 570);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [activeIdx, items.length, packTouched]);

  // Fly-to-cart parabola
  const flyToCart = (srcEl: HTMLElement | null, imgSrc: string, delay = 0) => {
    if (!srcEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bagBtn = document.querySelector('[data-cart-bag="true"], [aria-label^="Shopping bag"]');
    if (!bagBtn) return;
    const sr = srcEl.getBoundingClientRect();
    const br = bagBtn.getBoundingClientRect();

    const clone = document.createElement('img');
    clone.src = imgSrc;
    clone.style.position = 'fixed';
    clone.style.left = `${sr.left}px`;
    clone.style.top = `${sr.top}px`;
    clone.style.width = `${sr.width}px`;
    clone.style.height = `${sr.height}px`;
    clone.style.objectFit = 'cover';
    clone.style.zIndex = '70';
    clone.style.pointerEvents = 'none';
    clone.style.borderRadius = '8px';
    clone.style.boxShadow = '0 10px 14px rgba(0,0,0,.25)';
    document.body.appendChild(clone);

    const dx = br.left + br.width / 2 - (sr.left + sr.width / 2);
    const dy = br.top + br.height / 2 - (sr.top + sr.height / 2);
    const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);
    const k = Math.min(0.2, 30 / Math.max(sr.height, 1));

    const anim = clone.animate(
      [
        { transform: 'translate3d(0,0,0) scale(1.08) rotate(0deg)', opacity: 1 },
        {
          transform: `translate3d(${dx * 0.42}px, ${dy * 0.42 - lift}px, 0) scale(0.88) rotate(-10deg)`,
          opacity: 1,
          offset: 0.48,
        },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${Math.max(0.28, k)}) rotate(-16deg)`, opacity: 0.25 },
      ],
      { duration: 420, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      clone.remove();
      bagBtn.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
        { duration: 220 }
      );
    };
  };

  // Seeded storm pieces
  const stormPieces = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const a = ((i * 137.5) % 360) * (Math.PI / 180);
      const ph = i / 20 + ((i * 7) % 3) * 0.01;
      const spin = (i % 2 === 0 ? 1 : -1) * (180 + ((i * 43) % 180));
      const size = 0.7 + ((i * 19) % 7) * 0.1;
      return { i, a, ph, spin, size };
    });
  }, []);

  const filledCount = pack.filter((x) => x !== null).length;
  const remaining = 3 - filledCount;

  const handleAddPack = () => {
    if (remaining > 0) return;
    pack.forEach((fIdx, slotIdx) => {
      if (fIdx === null) return;
      const slotEl = document.getElementById(`pack-slot-${slotIdx}`);
      flyToCart(slotEl, items[fIdx].image, slotIdx * 120);
      addToCart(items[fIdx].product, 1);
    });
    setTimeout(() => {
      setPack([null, null, null]);
      setBuyDone(true);
      setTimeout(() => setBuyDone(false), 1600);
    }, 60);
  };

  const titleWords = displayItem.name.toUpperCase().split(' ');
  let letterCursor = 0;

  return (
    <div className="relative" style={{ backgroundColor: 'var(--flav, #6D597A)' }}>
      {/* TRAVELLING 3D CARD (Hero -> Inside -> Shop Card) */}
      <div
        ref={travellerRef}
        aria-hidden="true"
        className="fixed left-0 top-0 z-20 pointer-events-none"
        style={{
          transform: 'translate3d(720px, 360px, 0) translate(-50%, -50%) perspective(1200px)',
          width: '192px',
          height: '400px',
          opacity: 0,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Front Face */}
        <div
          ref={travellerFrontRef}
          className="absolute inset-0 rounded-[14px] overflow-hidden border-[3px] border-white/80 shadow-2xl"
          style={{
            backfaceVisibility: 'hidden',
            backgroundColor: activeItem.color,
            boxShadow: '0 10px 24px rgba(20,12,28,.42)',
          }}
        >
          {activeItem.image && (
            <img
              src={activeItem.image}
              alt={activeItem.name}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/25 to-transparent text-white">
            <p className="text-[9px] uppercase tracking-[0.2em] opacity-80">POTHYS</p>
            <p className="text-xs font-bold uppercase tracking-wide truncate">{activeItem.name}</p>
          </div>
        </div>

        {/* Back Face (Specifications / Silk Mark Card on 180° flip) */}
        <div
          className="absolute inset-0 rounded-[14px] p-4 flex flex-col justify-between text-[#1c1a1f] border-[3px] border-white/90 shadow-2xl"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            backgroundColor: activeItem.color,
          }}
        >
          <div className="bg-white/92 rounded-xl p-3.5 h-full flex flex-col justify-between text-[10px]">
            <div>
              <p className="font-black text-xs tracking-tight uppercase">POTHYS HERITAGE</p>
              <p className="text-[9px] font-mono uppercase tracking-wider text-[#66625C] mt-0.5">
                {activeItem.name}
              </p>
              <div className="h-[1.5px] bg-[#1c1a1f] my-2" />
              <div className="space-y-1.5 font-mono">
                {activeItem.specLines.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 border-b border-black/10 pb-1">
                    <span className="text-[#66625C]">{k}</span>
                    <span className="font-semibold text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-center opacity-75">
              WOVEN BY HAND · SILK MARK
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 1: HERO ARC CAROUSEL */}
      <section
        ref={heroRef}
        id="flavors"
        className="relative h-[92svh] min-h-[560px] overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: 'var(--flav, #6D597A)', touchAction: 'pan-y' }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button, a')) return;
          dragRef.current = {
            active: true,
            startX: e.clientX,
            pos0: posRef.current,
            v: 0,
            lastX: e.clientX,
            lastT: performance.now(),
          };
          tweenRef.current = null;
          lastInteractRef.current = Date.now();
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          const slotPx = Math.max(120, Math.min(window.innerWidth / 1440, window.innerHeight / 900) * 245);
          posRef.current = dragRef.current.pos0 - dx / slotPx;
          const now = performance.now();
          const dt = Math.max(1, now - dragRef.current.lastT);
          const instV = -(e.clientX - dragRef.current.lastX) / slotPx / dt;
          dragRef.current.v = lerp(dragRef.current.v, instV, 0.4);
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastT = now;
        }}
        onPointerUp={() => {
          if (!dragRef.current.active) return;
          const v = dragRef.current.v;
          dragRef.current.active = false;
          const flick = Math.max(-2, Math.min(2, v * 220));
          goTo(Math.round(posRef.current + flick));
        }}
      >
        {/* Feathered Circle Colour Reveal */}
        <div ref={revealRef} className="absolute inset-0 pointer-events-none" />

        {/* Concentric Rings */}
        <div
          className="pointer-events-none absolute left-1/2 top-[41%] -translate-x-1/2 -translate-y-1/2 w-[1600px] h-[1600px] rounded-full"
          style={{
            background:
              'repeating-radial-gradient(circle, rgba(255,255,255,.13) 0, rgba(255,255,255,.02) 40px, rgba(255,255,255,.13) 80px)',
            maskImage: 'radial-gradient(circle, #000 0 22%, rgba(0,0,0,.55) 34%, transparent 52%)',
            WebkitMaskImage:
              'radial-gradient(circle, #000 0 22%, rgba(0,0,0,.55) 34%, transparent 52%)',
          }}
        />

        {/* Side Arc Preview Cards (neighbours k = -2, -1, +1, +2) */}
        <div className="absolute inset-0 pointer-events-none">
          {[-2, -1, 1, 2].map((offset) => {
            const idx = (((activeIdx + offset) % items.length) + items.length) % items.length;
            const it = items[idx];
            const absK = Math.abs(offset);
            const dx = offset * 245;
            const dy = absK * 24;
            const h = absK === 1 ? 310 : 270;
            const rz = offset * 4;
            const ry = offset * 16;
            return (
              <button
                key={`${offset}-${it.handle}`}
                type="button"
                onClick={() => goTo(targetRef.current + offset)}
                className="pointer-events-auto hidden md:block absolute left-1/2 top-[44%] rounded-[14px] overflow-hidden border-2 border-white/60 shadow-xl transition-transform duration-500 hover:scale-105 cursor-pointer"
                style={{
                  width: `${h * 0.48}px`,
                  height: `${h}px`,
                  transform: `translate(-50%, -50%) translate3d(${dx}px, ${dy}px, ${-absK * 34}px) perspective(1000px) rotateZ(${rz}deg) rotateY(${ry}deg)`,
                  opacity: absK === 1 ? 0.92 : 0.65,
                }}
                aria-label={`Select ${it.name}`}
              >
                {it.image && <img src={it.image} alt={it.name} className="w-full h-full object-cover" />}
              </button>
            );
          })}
        </div>

        {/* Giant Outline Counter */}
        <div
          className="pointer-events-none absolute right-6 md:right-12 top-[12%] md:top-[58%] text-[72px] md:text-[180px] font-black leading-none select-none z-[1]"
          style={{
            WebkitTextFillColor: 'transparent',
            WebkitTextStroke: '1.5px rgba(255,255,255,.9)',
          }}
        >
          0{activeIdx + 1}
        </div>

        {/* Next Arrow Button */}
        <button
          type="button"
          onClick={() => goTo(targetRef.current + 1)}
          aria-label="Next collection"
          className="group absolute left-1/2 top-[70%] md:top-[72%] -translate-x-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white text-[#1c1a1f] flex items-center justify-center shadow-[0_6px_20px_rgba(40,28,60,.18)] transition-transform hover:scale-108 active:scale-94 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* Autoplay Toggle */}
        <button
          type="button"
          aria-pressed={autoplay}
          onClick={() => setAutoplay((a) => !a)}
          className="absolute right-6 md:right-10 top-6 md:top-[64%] z-30 flex items-center gap-2 text-white cursor-pointer"
        >
          <span className="w-6 h-6 rounded-full border border-white/80 flex items-center justify-center text-[10px]">
            {autoplay ? '❚❚' : '▶'}
          </span>
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase">AUTOPLAY</span>
        </button>

        {/* Letter-Rise Display Title */}
        <h2
          aria-live="polite"
          className="absolute left-4 right-4 bottom-8 md:bottom-10 text-center z-30 font-black uppercase tracking-[-0.01em] leading-[0.92] text-[#1c1a1f] text-[clamp(36px,6.2vw,86px)] pointer-events-none"
        >
          {titleWords.map((word, wIdx) => (
            <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mx-2">
              {word.split('').map((ch, cIdx) => {
                const idx = letterCursor++;
                const delay = titlePhase === 'out' ? idx * 11 : 120 + idx * 22;
                const y = titlePhase === 'out' ? (titleDir > 0 ? '-110%' : '110%') : '0%';
                return (
                  <span key={`${ch}-${cIdx}`} className="inline-block overflow-hidden">
                    <span
                      className="inline-block transition-all"
                      style={{
                        transitionDuration: titlePhase === 'out' ? '150ms' : '280ms',
                        transitionDelay: `${Math.round(delay * 0.45)}ms`,
                        transitionTimingFunction:
                          titlePhase === 'out'
                            ? 'cubic-bezier(.45,0,.75,.3)'
                            : 'cubic-bezier(.22,1,.36,1)',
                        transform: `translateY(${y})`,
                        opacity: titlePhase === 'out' ? 0 : 1,
                      }}
                    >
                      {ch}
                    </span>
                  </span>
                );
              })}
            </span>
          ))}
        </h2>
      </section>

      {/* SECTION 2: PINNED "INSIDE" WITH 180° FLIP & STORM */}
      <section
        ref={insideRef}
        id="inside"
        className="relative h-[400vh]"
        style={{ backgroundColor: 'var(--flav, #6D597A)' }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden flex items-center justify-center">
          {/* Storm Darkening Overlay */}
          <div
            className="absolute inset-0 bg-[#120d16] pointer-events-none"
            style={{ opacity: clamp(3.5 * stormQ) * 0.42 }}
          />

          {/* Outline Step Number (behind traveller) */}
          <div
            className="pointer-events-none select-none font-black text-[180px] md:text-[380px] leading-none"
            style={{
              WebkitTextFillColor: 'transparent',
              WebkitTextStroke: '1.6px rgba(255,255,255,.9)',
              opacity: 1 - clamp(4 * stormQ),
            }}
          >
            {STEPS[step].num}
          </div>

          {/* Target Box for Travelling Card */}
          <div
            ref={inBarRef}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[336px] md:w-[290px] md:h-[600px] pointer-events-none"
          />

          {/* Front HUD Layer */}
          <div
            className="absolute inset-0 max-w-[1440px] mx-auto px-6 md:px-10 pointer-events-none"
            style={{ opacity: 1 - clamp(4 * stormQ) }}
          >
            <div className="absolute left-6 md:left-10 top-[14%] md:top-[32%] max-w-md">
              <h2 className="font-black uppercase text-[#f0e8e0] text-[36px] md:text-[78px] leading-[0.93] tracking-[-0.01em]">
                {step === 3 ? activeItem.name : (
                  <>
                    <span className="block">{STEPS[step].line1}</span>
                    <span className="block">{STEPS[step].line2}</span>
                  </>
                )}
              </h2>
            </div>

            {/* 4 Step Icons */}
            <div className="pointer-events-auto absolute right-6 md:right-12 top-[14%] md:top-[34%] grid grid-cols-2 gap-1.5">
              {[Leaf, Award, ShieldCheck, Sparkles].map((Icon, i) => {
                const active = step === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      const el = insideRef.current;
                      if (!el) return;
                      const top = el.offsetTop + (i * 0.19 + 0.09) * (el.offsetHeight - window.innerHeight);
                      window.scrollTo({ top, behavior: 'smooth' });
                    }}
                    className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-[1.5px] border-white flex items-center justify-center transition-colors cursor-pointer ${
                      active ? 'bg-[#f0e8e0] text-[#1c1a1f]' : 'bg-transparent text-white'
                    }`}
                    aria-label={`Step ${i + 1}`}
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6" />
                  </button>
                );
              })}
            </div>

            <div className="absolute right-6 md:right-12 bottom-[14%] md:top-[62%] md:bottom-auto text-right font-mono text-xs md:text-sm uppercase tracking-[0.14em] text-white/90">
              <p>{STEPS[step].cap1}</p>
              <p>{STEPS[step].cap2}</p>
            </div>
          </div>

          {/* Single-Wave Storm of 20 Motifs */}
          {stormQ > 0 && stormQ < 1 && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {stormPieces.map((sp) => {
                const s = clamp((stormQ - 0.45 * sp.ph) / 0.55);
                if (s <= 0 || s >= 1) return null;
                const R = 0.55 * Math.hypot(1440, 900);
                const radius = (0.06 + Math.pow(s, 1.5) * 0.95) * R;
                const tx = Math.cos(sp.a) * radius;
                const ty = Math.sin(sp.a) * radius * 0.8;
                const op = Math.sin(Math.PI * s) * clamp(5 * stormQ) * clamp(6 * (1 - stormQ));
                const pieceImg = items[(sp.i % 3 === 0 ? activeIdx : sp.i) % items.length].image;
                return (
                  <img
                    key={sp.i}
                    src={pieceImg}
                    alt=""
                    className="absolute left-1/2 top-1/2 w-16 h-20 object-cover rounded-lg shadow-lg"
                    style={{
                      transform: `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0) scale(${(0.2 + 1.7 * s) * sp.size}) rotate(${sp.spin * s}deg)`,
                      opacity: op,
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: SHOP THE EDIT (Landing Zone for Travelling Bar) */}
      <section ref={shopRef} id="shop" className="bg-[#f0e8e0] text-[#1c1a1f] py-20 px-6 md:px-10">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <h2 className="font-black uppercase text-[54px] md:text-[94px] leading-[0.86] tracking-[-0.01em]">
              <span className="block">SHOP</span>
              <span className="block">THE EDIT</span>
            </h2>
            <p className="font-mono text-sm max-w-xs leading-relaxed text-[#44403C]">
              Five signature Pothys weaves. Authentic silk &amp; zari. Pick your favourite or build a
              trousseau pack.
            </p>
          </div>

          <div
            className="flex md:grid md:grid-cols-5 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4"
            style={{ perspective: '1200px' }}
          >
            {items.map((it, idx) => {
              const isLive = idx === activeIdx;
              const tilt = tilts[idx] || { x: 0, y: 0 };
              const isPoked = poked === idx;
              return (
                <div
                  key={it.handle}
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - r.left) / r.width - 0.5;
                    const y = (e.clientY - r.top) / r.height - 0.5;
                    setTilts((prev) => ({ ...prev, [idx]: { x, y } }));
                  }}
                  onMouseLeave={() => setTilts((prev) => ({ ...prev, [idx]: { x: 0, y: 0 } }))}
                  className="relative shrink-0 w-[68vw] max-w-[300px] md:w-auto h-[380px] rounded-[22px] p-5 flex flex-col items-center justify-between snap-center transition-all duration-150"
                  style={{
                    backgroundColor: it.color,
                    transformStyle: 'preserve-3d',
                    transform: `translateY(${tilt.x || tilt.y ? -8 : 0}px) rotateX(${-tilt.y * 12}deg) rotateY(${tilt.x * 12}deg)`,
                    boxShadow:
                      tilt.x || tilt.y ? '0 24px 40px -18px rgba(40,30,20,.35)' : undefined,
                  }}
                >
                  <Link
                    href={`/collections/${it.handle}`}
                    className="font-black uppercase text-center text-[#fbf7f2] text-xl leading-tight"
                  >
                    {it.name}
                  </Link>

                  <div
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      setPoked(idx);
                      setTimeout(() => setPoked(null), 500);
                    }}
                    className={`w-[120px] h-[230px] rounded-[12px] overflow-hidden shadow-xl cursor-pointer transition-transform duration-300 ${
                      isLive ? 'opacity-0' : 'opacity-100'
                    } ${isPoked ? 'scale-x-105 scale-y-95' : ''}`}
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    {it.image && (
                      <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                    )}
                  </div>

                  <div className="w-full flex items-center justify-between" style={{ transform: 'translateZ(40px)' }}>
                    <span className="text-xs font-mono text-white/95 font-semibold">
                      {formatPrice(it.product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(it.product, 1);
                      }}
                      aria-label={`Add ${it.name} to the cart`}
                      className="w-10 h-10 rounded-full bg-[#1c1a1f] text-white border-2 border-white flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: BUILD YOUR 3-PACK */}
      <section
        ref={rangeRef}
        id="range"
        className="relative bg-[#191a1e] text-[#f0e8e0] min-h-[90svh] overflow-hidden py-20 px-6 md:px-12"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-8 z-10">
            <h2 className="font-black uppercase text-[42px] md:text-[72px] leading-[0.93] tracking-[-0.01em]">
              <span className="block">BUILD YOUR</span>
              <span className="block">
                <span className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-[#f0e8e0] text-[#191a1e] mr-3 align-middle">
                  3
                </span>
                PACK &amp;
              </span>
              <span className="block">SAVE 10%</span>
            </h2>

            {/* 5 Thumbnails */}
            <div className="flex flex-wrap gap-4">
              {items.map((it, idx) => {
                const count = pack.filter((x) => x === idx).length;
                return (
                  <button
                    key={it.handle}
                    type="button"
                    onClick={() => {
                      setPackTouched(true);
                      const emptyIdx = pack.findIndex((x) => x === null);
                      if (emptyIdx === -1) return;
                      setPack((prev) => {
                        const next = [...prev];
                        next[emptyIdx] = idx;
                        return next;
                      });
                      setGlowColor(it.color);
                      setGlowPulse(true);
                      setTimeout(() => setGlowPulse(false), 600);
                    }}
                    className="group flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <div
                      className="relative w-20 h-20 md:w-24 md:h-24 rounded-2xl p-2 flex items-center justify-center transition-transform group-hover:-translate-y-1"
                      style={{ backgroundColor: it.color }}
                    >
                      {it.image && (
                        <img
                          src={it.image}
                          alt={it.name}
                          className="w-10 h-16 object-cover rounded-md shadow"
                        />
                      )}
                      {count > 0 && (
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#f0e8e0] text-[#191a1e] text-xs font-bold flex items-center justify-center">
                          {count === 1 ? <Check className="w-3.5 h-3.5" /> : count}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider max-w-[84px] truncate">
                      {it.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={remaining > 0}
              onClick={handleAddPack}
              className={`inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-bold text-sm transition-all cursor-pointer ${
                buyDone
                  ? 'bg-[#8fa8a3] text-[#191a1e] opacity-100'
                  : remaining > 0
                  ? 'bg-[#f0e8e0] text-[#191a1e] opacity-40 cursor-not-allowed'
                  : 'bg-[#f0e8e0] text-[#191a1e] hover:scale-105'
              }`}
            >
              {buyDone
                ? 'Added to cart'
                : remaining > 0
                ? `Pick ${remaining} more`
                : 'Add 3-Pack to Bag'}
            </button>
          </div>

          {/* Radial Glow & 3 Slots */}
          <div className="lg:col-span-6 relative h-[380px] md:h-[500px] flex items-center justify-center">
            <div
              className={`absolute w-[340px] h-[340px] md:w-[540px] md:h-[540px] rounded-full pointer-events-none transition-opacity duration-500 ${
                glowPulse ? 'opacity-55' : 'opacity-100'
              }`}
              style={{
                background: `radial-gradient(circle, ${glowColor}b8 0%, ${glowColor}60 32%, transparent 68%)`,
              }}
            />

            <div className="relative z-10 grid grid-cols-3 gap-4 md:gap-8 items-center">
              {pack.map((fIdx, slotIdx) => {
                const it = fIdx !== null ? items[fIdx] : null;
                return (
                  <div
                    key={slotIdx}
                    className="relative w-24 h-40 md:w-36 md:h-56 flex items-center justify-center"
                  >
                    {it ? (
                      <>
                        <img
                          id={`pack-slot-${slotIdx}`}
                          src={it.image}
                          alt={it.name}
                          className="w-20 h-36 md:w-28 md:h-48 object-cover rounded-xl shadow-2xl transition-all duration-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPackTouched(true);
                            setPack((prev) => {
                              const next = [...prev];
                              next[slotIdx] = null;
                              return next;
                            });
                          }}
                          aria-label={`Remove ${it.name}`}
                          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#191a1e] text-[#f0e8e0] border-2 border-[#f0e8e0] flex items-center justify-center hover:scale-110 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#191a1e] text-[#f0e8e0] border-2 border-[#f0e8e0] flex items-center justify-center">
                        <X className="w-4 h-4 opacity-50" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
