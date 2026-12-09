'use client';
import React, { useId, useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';

/* ─────────────────────────────────────────────────────────────
   CSS DESIGN TOKENS – injected on :root
───────────────────────────────────────────────────────────── */
const PALETTE_VARS = `
  :root {
    --maroon:      #4A0D18;
    --maroon-deep: #2A060D;
    --maroon-glow: #7A1B2B;
    --gold:        #D4AF37;
    --gold-light:  #F7E7A1;
    --gold-dark:   #7A5A14;
    --gold-mid:    #B8912F;
    --ruby:        #9B1B30;
    --emerald:     #1B5C3A;
    --pearl:       #F5EDD8;
  }
`;

/* ─────────────────────────────────────────────────────────────
   AMBIENT COLOUR SAMPLER  (video → CSS var)
───────────────────────────────────────────────────────────── */
function useAmbientColor() {
  useEffect(() => {
    let canvas: HTMLCanvasElement | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let tainted = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const set = (r: number, g: number, b: number) =>
      document.documentElement.style.setProperty('--ambient-glow', `rgba(${r},${g},${b},0.38)`);

    const sample = () => {
      const v = document.querySelector<HTMLVideoElement>('video[src*="snehalayaa"]');
      if (!v || v.readyState < 2 || tainted) return;
      if (!canvas) { canvas = document.createElement('canvas'); canvas.width = 8; canvas.height = 8; ctx = canvas.getContext('2d'); }
      try {
        ctx?.drawImage(v, 0, 0, 8, 8);
        const d = ctx?.getImageData(0, 0, 8, 8).data;
        if (!d) return;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i+1]; b += d[i+2]; }
        const n = d.length / 4;
        set(Math.round(r/n), Math.round(g/n), Math.round(b/n));
      } catch { tainted = true; }
    };

    const start = () => { intervalId = setInterval(sample, 700); };
    const stop  = () => { if (intervalId !== undefined) clearInterval(intervalId); };
    start();
    const onVis = () => document.hidden ? stop() : start();
    document.addEventListener('visibilitychange', onVis);
    return () => { stop(); document.removeEventListener('visibilitychange', onVis); };
  }, []);
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
export const AuthBackdrop: React.FC = () => {
  const rm  = useReducedMotion();
  const uid = useId().replace(/:/g, 'u');
  useAmbientColor();

  /* shorthand for namespaced ids */
  const id = (s: string) => `${uid}${s}`;

  /* ── gem colour lookup ── */
  const gemFill = (kind: 'ruby' | 'emerald' | 'sapphire') =>
    kind === 'ruby'    ? `url(#${id('gRuby')})`    :
    kind === 'emerald' ? `url(#${id('gEmerald')})` :
                         `url(#${id('gSapphire')})`;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 10 }}
      aria-hidden="true"
    >
      <style>{PALETTE_VARS}</style>

      {/* ═══════════════════════════════════════════════════════════
          FULL-VIEWPORT SVG CANVAS
      ═══════════════════════════════════════════════════════════ */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* ════════════════ SHARED DEFS ════════════════ */}
        <defs>

          {/* ── Base gradients ── */}
          <radialGradient id={id('bgGrad')} cx="50%" cy="50%" r="65%">
            <stop offset="0%"   stopColor="#5E1220"/>
            <stop offset="50%"  stopColor="#4A0D18"/>
            <stop offset="100%" stopColor="#2A060D"/>
          </radialGradient>

          <radialGradient id={id('bgGlow')} cx="50%" cy="50%" r="38%">
            <stop offset="0%"   stopColor="#7A1B2B" stopOpacity="0.55"/>
            <stop offset="100%" stopColor="#2A060D" stopOpacity="0"/>
          </radialGradient>

          <radialGradient id={id('vignet')} cx="50%" cy="50%" r="70%">
            <stop offset="30%"  stopColor="#2A060D" stopOpacity="0"/>
            <stop offset="100%" stopColor="#130205" stopOpacity="0.85"/>
          </radialGradient>

          {/* ── Gold metallic gradients (135°) ── */}
          {/* Diagonal shimmer — main emboss gold */}
          <linearGradient id={id('goldD')} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#7A5A14"/>
            <stop offset="28%"  stopColor="#C9A227"/>
            <stop offset="52%"  stopColor="#F7E7A1"/>
            <stop offset="72%"  stopColor="#D4AF37"/>
            <stop offset="100%" stopColor="#7A5A14"/>
          </linearGradient>

          {/* Horizontal gold for column shafts */}
          <linearGradient id={id('goldH')} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#5A4010"/>
            <stop offset="20%"  stopColor="#B89030"/>
            <stop offset="50%"  stopColor="#F7E7A1"/>
            <stop offset="80%"  stopColor="#B89030"/>
            <stop offset="100%" stopColor="#5A4010"/>
          </linearGradient>

          {/* Vertical gold for borders */}
          <linearGradient id={id('goldV')} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%"   stopColor="#B8912F" stopOpacity="0.3"/>
            <stop offset="25%"  stopColor="#F7E7A1" stopOpacity="0.9"/>
            <stop offset="50%"  stopColor="#D4AF37" stopOpacity="1"/>
            <stop offset="75%"  stopColor="#F7E7A1" stopOpacity="0.9"/>
            <stop offset="100%" stopColor="#B8912F" stopOpacity="0.3"/>
          </linearGradient>

          <linearGradient id={id('goldHB')} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#B8912F" stopOpacity="0.3"/>
            <stop offset="20%"  stopColor="#F7E7A1" stopOpacity="0.9"/>
            <stop offset="50%"  stopColor="#D4AF37" stopOpacity="1"/>
            <stop offset="80%"  stopColor="#F7E7A1" stopOpacity="0.9"/>
            <stop offset="100%" stopColor="#B8912F" stopOpacity="0.3"/>
          </linearGradient>

          {/* ── Gem stone radial gradients ── */}
          <radialGradient id={id('gRuby')} cx="32%" cy="28%" r="68%">
            <stop offset="0%"   stopColor="#FF8080"/>
            <stop offset="45%"  stopColor="#9B1B30"/>
            <stop offset="100%" stopColor="#400010"/>
          </radialGradient>
          <radialGradient id={id('gEmerald')} cx="32%" cy="28%" r="68%">
            <stop offset="0%"   stopColor="#70FFA8"/>
            <stop offset="45%"  stopColor="#1B5C3A"/>
            <stop offset="100%" stopColor="#082818"/>
          </radialGradient>
          <radialGradient id={id('gSapphire')} cx="32%" cy="28%" r="68%">
            <stop offset="0%"   stopColor="#90B8FF"/>
            <stop offset="45%"  stopColor="#1A3A7A"/>
            <stop offset="100%" stopColor="#08182E"/>
          </radialGradient>

          {/* ── Silk weave tile ── */}
          <pattern id={id('weave')} x="0" y="0" width="6" height="6"
            patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="none"/>
            <line x1="0" y1="0" x2="0" y2="6" stroke="#FAF0D0" strokeWidth="0.4" opacity="0.13"/>
            <line x1="3" y1="0" x2="3" y2="6" stroke="#FAF0D0" strokeWidth="0.2" opacity="0.06"/>
          </pattern>

          {/* Shimmer sweep gradient */}
          <linearGradient id={id('sweep')} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#F7E7A1" stopOpacity="0"/>
            <stop offset="50%"  stopColor="#F7E7A1" stopOpacity="0.055"/>
            <stop offset="100%" stopColor="#F7E7A1" stopOpacity="0"/>
          </linearGradient>

          {/* ── Filters ── */}
          {/* Emboss: raised gesso look */}
          <filter id={id('emboss')} x="-8%" y="-8%" width="116%" height="116%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur"/>
            <feOffset dx="1.5" dy="2.5" in="blur" result="shadow"/>
            <feFlood floodColor="#1A0408" floodOpacity="0.6" result="shadowColor"/>
            <feComposite in="shadowColor" in2="shadow" operator="in" result="shadowFinal"/>
            <feMerge>
              <feMergeNode in="shadowFinal"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {/* Soft outer glow */}
          <filter id={id('glow')} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blurred"/>
            <feMerge><feMergeNode in="blurred"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>

          {/* Gem sparkle */}
          <filter id={id('gem')} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blurred"/>
            <feMerge><feMergeNode in="blurred"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>

          {/* Lamp warm glow */}
          <filter id={id('lamp')} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/>
            <feColorMatrix in="b" type="matrix"
              values="1.2 0.2 0 0 0  0.5 0.8 0 0 0  0 0 0.2 0 0  0 0 0 0.9 0"
              result="warm"/>
            <feMerge><feMergeNode in="warm"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>

          {/* ════════ REUSABLE SYMBOLS ════════ */}

          {/* 12-petal lotus mandala — used in corners */}
          <symbol id={id('sLotus')} viewBox="-90 -90 180 180">
            {/* Outer decorative ring */}
            <circle r="84" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.5" opacity="0.6"/>
            <circle r="78" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="0.6" opacity="0.4"/>
            {/* 12 outer petals */}
            {Array.from({length:12}).map((_,i) => (
              <g key={i} transform={`rotate(${i*30})`}>
                <ellipse cx="0" cy="-58" rx="12" ry="24"
                  fill={`url(#${id('goldD')})`} fillOpacity="0.22"
                  stroke={`url(#${id('goldD')})`} strokeWidth="1.4" opacity="0.85"/>
                {/* Highlight inner edge of each petal */}
                <line x1="-3" y1="-36" x2="0" y2="-78"
                  stroke="#F7E7A1" strokeWidth="0.6" opacity="0.4"/>
                {/* Pearl dot between petals */}
                <circle cx="0" cy="-88" r="2.2"
                  fill="#F5EDD8" opacity="0.7"/>
              </g>
            ))}
            {/* 12 inner petals */}
            {Array.from({length:12}).map((_,i) => (
              <ellipse key={i} cx="0" cy="-32" rx="7" ry="16"
                fill={`url(#${id('goldD')})`} fillOpacity="0.35"
                stroke={`url(#${id('goldD')})`} strokeWidth="0.9" opacity="0.7"
                transform={`rotate(${i*30 + 15})`}/>
            ))}
            {/* Centre ring and gem */}
            <circle r="16" fill={`url(#${id('goldD')})`} fillOpacity="0.55"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.5" opacity="0.9"/>
            <circle r="10" fill={gemFill('ruby')}/>
            <circle r="10" fill="none" stroke="#F7E7A1" strokeWidth="1" opacity="0.8"/>
            {/* Specular highlight on gem */}
            <circle cx="-3" cy="-3" r="3.5" fill="#FFFFFF" opacity="0.3"/>
            {/* Inner dot ring */}
            {Array.from({length:8}).map((_,i) => (
              <circle key={i} cx={0} cy={-22} r="1.8"
                fill="#F5EDD8" opacity="0.65"
                transform={`rotate(${i*45})`}/>
            ))}
          </symbol>

          {/* Single kalka/mango motif */}
          <symbol id={id('sKalka')} viewBox="-18 -44 36 88">
            {/* Outer shape */}
            <path d="M 0 40 C -16 22 -20 -6 -6 -28 C -1 -38 7 -42 12 -34 C 20 -20 12 4 0 40 Z"
              fill={`url(#${id('goldD')})`} fillOpacity="0.2"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4" opacity="0.9"/>
            {/* Inner detail */}
            <path d="M 0 28 C -8 14 -10 -4 -2 -18 C 1 -24 6 -24 9 -18 C 13 -8 6 10 0 28 Z"
              fill={`url(#${id('goldD')})`} fillOpacity="0.12"
              stroke={`url(#${id('goldD')})`} strokeWidth="0.7" opacity="0.6"/>
            {/* Tip curl */}
            <path d="M 12 -34 C 19 -44 24 -40 19 -28"
              fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.2" opacity="0.75"/>
            {/* Center vein */}
            <line x1="0" y1="38" x2="0" y2="-30"
              stroke="#F7E7A1" strokeWidth="0.5" opacity="0.4"/>
          </symbol>

          {/* Temple bell */}
          <symbol id={id('sBell')} viewBox="-11 -28 22 44">
            <path d="M 0 -26 C -9 -24 -11 -10 -11 2 L 11 2 C 11 -10 9 -24 0 -26 Z"
              fill={`url(#${id('goldD')})`} fillOpacity="0.8"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            {/* Highlight edge */}
            <path d="M -8 -22 C -10 -12 -10 -2 -9 2"
              fill="none" stroke="#F7E7A1" strokeWidth="0.7" opacity="0.5"/>
            <rect x="-8" y="2" width="16" height="3.5" rx="1.5"
              fill={`url(#${id('goldD')})`} fillOpacity="0.9"/>
            <circle cx="0" cy="12" r="2.8"
              fill={`url(#${id('goldD')})`} opacity="0.9"/>
            <line x1="0" y1="5.5" x2="0" y2="9.5"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.2" opacity="0.8"/>
          </symbol>

          {/* Kuthuvilakku (temple lamp) */}
          <symbol id={id('sLamp')} viewBox="-22 -62 44 80">
            {/* Base plate */}
            <rect x="-18" y="16" width="36" height="5" rx="2.5"
              fill={`url(#${id('goldD')})`} fillOpacity="0.85"/>
            <rect x="-12" y="11" width="24" height="5" rx="2.5"
              fill={`url(#${id('goldD')})`} fillOpacity="0.85"/>
            {/* Stem */}
            <rect x="-3.5" y="-8" width="7" height="19"
              fill={`url(#${id('goldH')})`} fillOpacity="0.75"/>
            {/* Oil bowl */}
            <path d="M -16 -8 Q -16 6 0 8 Q 16 6 16 -8 L 12 -20 L -12 -20 Z"
              fill={`url(#${id('goldD')})`} fillOpacity="0.65"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            {/* Wick nub */}
            <ellipse cx="0" cy="-24" rx="5" ry="7"
              fill={`url(#${id('goldD')})`} fillOpacity="0.7"/>
            {/* Flame */}
            <ellipse cx="0" cy="-40" rx="4.5" ry="9" fill="#F6C44A" opacity="0.9"/>
            <ellipse cx="0" cy="-46" rx="2.5" ry="6" fill="#FFF5C0" opacity="0.7"/>
            <ellipse cx="0.8" cy="-49" rx="1.2" ry="3" fill="#FFFFFF" opacity="0.5"/>
          </symbol>

          {/* Gem cabochon */}
          <symbol id={id('sCab')} viewBox="-9 -9 18 18">
            <circle r="8.5" fill={`url(#${id('goldD')})`}/>
            <circle r="6.5" id={id('gemFace')}/>
            <circle r="6.5" fill="none" stroke="#F7E7A1" strokeWidth="0.8" opacity="0.7"/>
            <circle cx="-1.8" cy="-2" r="2.2" fill="#FFFFFF" opacity="0.28"/>
          </symbol>

        </defs>

        {/* ════════════════════════════════════════════════════════
            L 1 – BASE GRADIENT
        ════════════════════════════════════════════════════════ */}
        <rect width="1440" height="900" fill={`url(#${id('bgGrad')})`}/>

        {/* ════════════════════════════════════════════════════════
            L 2 – SILK WEAVE TEXTURE
        ════════════════════════════════════════════════════════ */}
        <rect width="1440" height="900" fill={`url(#${id('weave')})`}/>

        {/* ════════════════════════════════════════════════════════
            L 3 – WARM RADIAL GLOW behind modal centre
        ════════════════════════════════════════════════════════ */}
        <rect width="1440" height="900" fill={`url(#${id('bgGlow')})`}/>

        {/* ════════════════════════════════════════════════════════
            L 4 – SLOW-SPINNING LOTUS CHAKRA behind modal (8–10%)
        ════════════════════════════════════════════════════════ */}
        <g
          opacity="0.09"
          style={{
            transformOrigin: '720px 450px',
            animation: rm ? 'none' : 'tBgMandala 120s linear infinite',
          }}
        >
          {/* 3 concentric rings */}
          {[340, 280, 210].map((r,i) => (
            <circle key={i} cx="720" cy="450" r={r}
              fill="none" stroke={`url(#${id('goldD')})`}
              strokeWidth={i===0?1.2:0.6}/>
          ))}
          {/* 16 outer petals */}
          {Array.from({length:16}).map((_,i) => (
            <ellipse key={i} cx="720" cy={450-272} rx="18" ry="58"
              fill={`url(#${id('goldD')})`} fillOpacity="0.45"
              stroke={`url(#${id('goldD')})`} strokeWidth="1"
              style={{transformOrigin:'720px 450px'}}
              transform={`rotate(${i*22.5},720,450)`}/>
          ))}
          {/* 8 inner petals */}
          {Array.from({length:8}).map((_,i) => (
            <ellipse key={i} cx="720" cy={450-168} rx="12" ry="40"
              fill={`url(#${id('goldD')})`} fillOpacity="0.3"
              stroke={`url(#${id('goldD')})`} strokeWidth="0.8"
              transform={`rotate(${i*45},720,450)`}/>
          ))}
          {/* Spoke lines */}
          {Array.from({length:24}).map((_,i) => (
            <line key={i} x1="720" y1="450" x2="720" y2="112"
              stroke={`url(#${id('goldD')})`} strokeWidth="0.4"
              transform={`rotate(${i*15},720,450)`}/>
          ))}
          <circle cx="720" cy="450" r="55" fill="none"
            stroke={`url(#${id('goldD')})`} strokeWidth="0.8"/>
          <circle cx="720" cy="450" r="28" fill="none"
            stroke={`url(#${id('goldD')})`} strokeWidth="0.5"/>
        </g>

        {/* ════════════════════════════════════════════════════════
            L 5 – DOUBLE INNER BORDER
        ════════════════════════════════════════════════════════ */}
        <rect x="22" y="22" width="1396" height="856" rx="3"
          fill="none" stroke={`url(#${id('goldHB')})`} strokeWidth="1.6" opacity="0.7"/>
        <rect x="30" y="30" width="1380" height="840" rx="2"
          fill="none" stroke={`url(#${id('goldHB')})`} strokeWidth="0.7" opacity="0.4"/>

        {/* ════════════════════════════════════════════════════════
            L 6 – TOP VALANCE  (70px tall — matches the visible margin)
            Scalloped cusped arch row + bells + garlands + crest
        ════════════════════════════════════════════════════════ */}
        <g filter={`url(#${id('emboss')})`}>
          {/* Valance back-fill so arch pops */}
          <rect x="22" y="22" width="1396" height="58" fill="#2A060D"/>

          {/* ── Scalloped arch row: 18 pointed arches, each ~80px wide ── */}
          {Array.from({length:18}).map((_,i) => {
            const cx = 40 + i * 80;
            const archTop = 24;
            const archBot = 72;
            const hw = 34; // half-width
            return (
              <g key={i}>
                {/* Cusped pointed arch */}
                <path
                  d={`M ${cx-hw} ${archBot}
                      L ${cx-hw} ${archTop+24}
                      Q ${cx-hw} ${archTop+10} ${cx-hw+10} ${archTop+8}
                      Q ${cx} ${archTop-4} ${cx+hw-10} ${archTop+8}
                      Q ${cx+hw} ${archTop+10} ${cx+hw} ${archTop+24}
                      L ${cx+hw} ${archBot} Z`}
                  fill={`url(#${id('goldD')})`}
                  fillOpacity="0.14"
                  stroke={`url(#${id('goldD')})`}
                  strokeWidth="1.6"
                  opacity="0.85"
                />
                {/* Arch inner highlight */}
                <path
                  d={`M ${cx-hw+3} ${archBot}
                      L ${cx-hw+3} ${archTop+26}
                      Q ${cx-hw+3} ${archTop+14} ${cx-hw+12} ${archTop+12}
                      Q ${cx} ${archTop+1} ${cx+hw-12} ${archTop+12}
                      Q ${cx+hw-3} ${archTop+14} ${cx+hw-3} ${archTop+26}`}
                  fill="none"
                  stroke="#F7E7A1"
                  strokeWidth="0.6"
                  opacity="0.35"
                />
                {/* Finial atop each arch */}
                <circle cx={cx} cy={archTop-3} r="4.5"
                  fill={`url(#${id('goldD')})`} opacity="0.9"/>
                <circle cx={cx} cy={archTop-3} r="2"
                  fill="#F7E7A1" opacity="0.65"/>
                <rect x={cx-1.5} y={archTop-14} width="3" height="10"
                  fill={`url(#${id('goldD')})`} opacity="0.8"/>
                {/* Tiny gemstone on every 3rd arch */}
                {i % 3 === 1 && (
                  <g filter={`url(#${id('gem')})`}
                    style={{animation: rm ? 'none' : `tGemTwinkle ${2.4+i*0.18}s ease-in-out ${i*0.3}s infinite alternate`}}>
                    <use href={`#${id('sCab')}`} x={cx-6} y={archTop+28} width="12" height="12">
                      <desc>{i%2===0?'ruby':'sapphire'}</desc>
                    </use>
                    <circle cx={cx} cy={archTop+34} r="6"
                      fill={i%2===0?gemFill('ruby'):gemFill('sapphire')}/>
                    <circle cx={cx} cy={archTop+34} r="6"
                      fill="none" stroke="#F7E7A1" strokeWidth="0.8" opacity="0.7"/>
                    <circle cx={cx-1.5} cy={archTop+32} r="1.8"
                      fill="#FFFFFF" opacity="0.3"/>
                    {/* Gold bezel */}
                    <circle cx={cx} cy={archTop+34} r="8"
                      fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.2" opacity="0.85"/>
                  </g>
                )}
              </g>
            );
          })}

          {/* ── Horizontal gold bar below arches ── */}
          <rect x="22" y="72" width="1396" height="4"
            fill={`url(#${id('goldHB')})`} opacity="0.75"/>
          <rect x="22" y="78" width="1396" height="1.5"
            fill={`url(#${id('goldHB')})`} opacity="0.4"/>
        </g>

        {/* ── Centred lotus crest ── */}
        <g transform="translate(720,52)" filter={`url(#${id('glow')})`} opacity="0.95">
          {/* Gold oval backing */}
          <ellipse cx="0" cy="0" rx="52" ry="32"
            fill={`url(#${id('goldD')})`} fillOpacity="0.9"/>
          <ellipse cx="0" cy="0" rx="52" ry="32"
            fill="none" stroke="#F7E7A1" strokeWidth="1" opacity="0.7"/>
          <ellipse cx="0" cy="0" rx="40" ry="22" fill="#2A060D" opacity="0.85"/>
          {/* Mini lotus petals */}
          {[0,45,90,135,180,225,270,315].map((a,i) => (
            <ellipse key={i} cx="0" cy="-16" rx="5" ry="11"
              fill={`url(#${id('goldD')})`} fillOpacity="0.55"
              stroke={`url(#${id('goldD')})`} strokeWidth="0.9"
              transform={`rotate(${a})`}/>
          ))}
          {/* Ruby center */}
          <circle r="8" fill={gemFill('ruby')}/>
          <circle r="8" fill="none" stroke="#F7E7A1" strokeWidth="1" opacity="0.8"/>
          <circle cx="-2" cy="-2" r="2.5" fill="#FFFFFF" opacity="0.3"/>
        </g>

        {/* ── Jasmine garland swags + bells on each side of crest ── */}
        {/* Left swag */}
        <g opacity="0.7">
          <path d="M 668 64 Q 560 110 440 88 Q 360 76 290 100"
            fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.4" strokeDasharray="5 3.5"/>
          {/* Pearl dots along path */}
          {[[660,66],[630,74],[598,84],[566,92],[534,96],[502,96],[468,93],[436,90],[404,88],[372,84],[340,88],[310,95]].map(([x,y],i) => (
            <circle key={i} cx={x} cy={y} r={i%2===0?2.8:1.8}
              fill={i%3===0?"#F7E7A1":i%3===1?"#F5EDD8":"#D4AF37"} opacity="0.85"/>
          ))}
          {/* Bells hanging at dip */}
          <g transform="translate(502,97)"
            style={{transformOrigin:'502px 97px', animation: rm?'none':'tBellSway 4.5s ease-in-out infinite alternate'}}>
            <use href={`#${id('sBell')}`} x="-11" y="0" width="22" height="44"/>
          </g>
          <g transform="translate(436,91)"
            style={{transformOrigin:'436px 91px', animation: rm?'none':'tBellSway 5s ease-in-out 0.8s infinite alternate'}}>
            <use href={`#${id('sBell')}`} x="-9" y="0" width="18" height="36" opacity="0.75"/>
          </g>
        </g>
        {/* Right swag (mirror) */}
        <g opacity="0.7">
          <path d="M 772 64 Q 880 110 1000 88 Q 1080 76 1150 100"
            fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.4" strokeDasharray="5 3.5"/>
          {[[780,66],[810,74],[842,84],[874,92],[906,96],[938,96],[972,93],[1004,90],[1036,88],[1068,84],[1100,88],[1130,95]].map(([x,y],i) => (
            <circle key={i} cx={x} cy={y} r={i%2===0?2.8:1.8}
              fill={i%3===0?"#F7E7A1":i%3===1?"#F5EDD8":"#D4AF37"} opacity="0.85"/>
          ))}
          <g transform="translate(938,97)"
            style={{transformOrigin:'938px 97px', animation: rm?'none':'tBellSway 4.5s ease-in-out 0.4s infinite alternate'}}>
            <use href={`#${id('sBell')}`} x="-11" y="0" width="22" height="44"/>
          </g>
          <g transform="translate(1004,91)"
            style={{transformOrigin:'1004px 91px', animation: rm?'none':'tBellSway 5s ease-in-out 1.2s infinite alternate'}}>
            <use href={`#${id('sBell')}`} x="-9" y="0" width="18" height="36" opacity="0.75"/>
          </g>
        </g>

        {/* ════════════════════════════════════════════════════════
            L 7 – LEFT TEMPLE COLUMN  (0–110px wide)
        ════════════════════════════════════════════════════════ */}
        <g className="md-pillar">
          {/* ── Shaft fill ── */}
          {/* Outer shaft rectangle */}
          <rect x="22" y="80" width="88" height="748"
            fill={`url(#${id('goldH')})`} fillOpacity="0.08"
            stroke={`url(#${id('goldD')})`} strokeWidth="1.2" strokeOpacity="0.55"/>

          {/* ── Vertical fluting grooves ── */}
          {[38,50,62,74,86,98].map((x,i) => (
            <g key={i}>
              <line x1={x} y1="82" x2={x} y2="828"
                stroke={`url(#${id('goldV')})`} strokeWidth={i===0||i===5?1.2:0.6}
                opacity={i===0||i===5?0.5:0.28}/>
              {/* Raised bead every ~120px along outer grooves */}
              {(i===0||i===5) && [180,300,420,540,660,760].map((y,j) => (
                <circle key={j} cx={x} cy={y} r="2.5"
                  fill={`url(#${id('goldD')})`} opacity="0.65"/>
              ))}
            </g>
          ))}

          {/* ── Lotus capital (top of column) ── */}
          <g transform="translate(66,82)" filter={`url(#${id('emboss')})`} opacity="0.9">
            {/* Capital block */}
            <rect x="-44" y="-12" width="88" height="20" rx="4"
              fill={`url(#${id('goldD')})`} fillOpacity="0.75"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            <rect x="-38" y="-20" width="76" height="12" rx="3"
              fill={`url(#${id('goldD')})`} fillOpacity="0.65"
              stroke={`url(#${id('goldD')})`} strokeWidth="1"/>
            {/* Lotus buds on capital */}
            {[-28,-8,12,32].map((dx,i) => (
              <g key={i} transform={`translate(${dx},-26)`}>
                <ellipse cx="0" cy="0" rx="7" ry="14"
                  fill={`url(#${id('goldD')})`} fillOpacity="0.7"
                  stroke={`url(#${id('goldD')})`} strokeWidth="1.2"/>
                <ellipse cx="0" cy="0" rx="3.5" ry="9"
                  fill={`url(#${id('goldD')})`} fillOpacity="0.4"/>
                <line x1="0" y1="-8" x2="0" y2="6"
                  stroke="#F7E7A1" strokeWidth="0.5" opacity="0.5"/>
              </g>
            ))}
          </g>

          {/* ── Lotus petal base (bottom) ── */}
          <g transform="translate(66,828)" filter={`url(#${id('emboss')})`} opacity="0.9">
            <rect x="-44" y="-8" width="88" height="20" rx="4"
              fill={`url(#${id('goldD')})`} fillOpacity="0.75"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            <rect x="-38" y="12" width="76" height="10" rx="3"
              fill={`url(#${id('goldD')})`} fillOpacity="0.6"
              stroke={`url(#${id('goldD')})`} strokeWidth="1"/>
            {/* Fan of lotus petals outward */}
            {[-28,-14,0,14,28].map((dx,i) => (
              <ellipse key={i} cx={dx} cy={-22}
                rx="10" ry="18"
                fill={`url(#${id('goldD')})`} fillOpacity="0.55"
                stroke={`url(#${id('goldD')})`} strokeWidth="1.2"
                transform={`rotate(${(i-2)*12}, ${dx}, -22)`}/>
            ))}
          </g>

          {/* ── Kalka + vine strip down shaft centre ── */}
          {[148,260,372,484,596,708].map((y,i) => (
            <g key={i}>
              <use href={`#${id('sKalka')}`}
                x="48" y={y} width="36" height="72"
                opacity="0.72"/>
              {/* Connecting vine dots */}
              {[0,1,2].map(j => (
                <circle key={j} cx="66" cy={y+72+(j*8)} r="1.8"
                  fill={`url(#${id('goldD')})`} opacity="0.45"/>
              ))}
            </g>
          ))}

          {/* ── Inner double gold border (facing the modal) ── */}
          <line x1="110" y1="22" x2="110" y2="878"
            stroke={`url(#${id('goldV')})`} strokeWidth="2" opacity="0.7"/>
          <line x1="116" y1="22" x2="116" y2="878"
            stroke={`url(#${id('goldV')})`} strokeWidth="0.8" opacity="0.4"/>

          {/* ── Gem cabochons between column and modal ── */}
          {[160,270,390,510,630,750].map((y,i) => {
            const kinds: ('ruby'|'emerald'|'sapphire')[] = ['ruby','emerald','sapphire','ruby','emerald','sapphire'];
            return (
              <g key={i}
                filter={`url(#${id('gem')})`}
                style={{animation: rm?'none':`tGemTwinkle ${2.8+i*0.22}s ease-in-out ${i*0.38}s infinite alternate`}}>
                <circle cx="128" cy={y} r="9" fill={gemFill(kinds[i])}/>
                <circle cx="128" cy={y} r="9" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.6" opacity="0.9"/>
                <circle cx="128" cy={y} r="12" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="0.7" opacity="0.55"/>
                <circle cx="124" cy={y-3} r="2.5" fill="#FFFFFF" opacity="0.28"/>
              </g>
            );
          })}
        </g>

        {/* ════════════════════════════════════════════════════════
            L 8 – RIGHT TEMPLE COLUMN  (mirror)
        ════════════════════════════════════════════════════════ */}
        <g className="md-pillar" transform="translate(1440,0) scale(-1,1)">
          <rect x="22" y="80" width="88" height="748"
            fill={`url(#${id('goldH')})`} fillOpacity="0.08"
            stroke={`url(#${id('goldD')})`} strokeWidth="1.2" strokeOpacity="0.55"/>
          {[38,50,62,74,86,98].map((x,i) => (
            <g key={i}>
              <line x1={x} y1="82" x2={x} y2="828"
                stroke={`url(#${id('goldV')})`} strokeWidth={i===0||i===5?1.2:0.6}
                opacity={i===0||i===5?0.5:0.28}/>
              {(i===0||i===5) && [180,300,420,540,660,760].map((y,j) => (
                <circle key={j} cx={x} cy={y} r="2.5"
                  fill={`url(#${id('goldD')})`} opacity="0.65"/>
              ))}
            </g>
          ))}
          <g transform="translate(66,82)" filter={`url(#${id('emboss')})`} opacity="0.9">
            <rect x="-44" y="-12" width="88" height="20" rx="4"
              fill={`url(#${id('goldD')})`} fillOpacity="0.75"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            <rect x="-38" y="-20" width="76" height="12" rx="3"
              fill={`url(#${id('goldD')})`} fillOpacity="0.65"
              stroke={`url(#${id('goldD')})`} strokeWidth="1"/>
            {[-28,-8,12,32].map((dx,i) => (
              <g key={i} transform={`translate(${dx},-26)`}>
                <ellipse cx="0" cy="0" rx="7" ry="14"
                  fill={`url(#${id('goldD')})`} fillOpacity="0.7"
                  stroke={`url(#${id('goldD')})`} strokeWidth="1.2"/>
                <ellipse cx="0" cy="0" rx="3.5" ry="9"
                  fill={`url(#${id('goldD')})`} fillOpacity="0.4"/>
              </g>
            ))}
          </g>
          <g transform="translate(66,828)" filter={`url(#${id('emboss')})`} opacity="0.9">
            <rect x="-44" y="-8" width="88" height="20" rx="4"
              fill={`url(#${id('goldD')})`} fillOpacity="0.75"
              stroke={`url(#${id('goldD')})`} strokeWidth="1.4"/>
            <rect x="-38" y="12" width="76" height="10" rx="3"
              fill={`url(#${id('goldD')})`} fillOpacity="0.6"
              stroke={`url(#${id('goldD')})`} strokeWidth="1"/>
            {[-28,-14,0,14,28].map((dx,i) => (
              <ellipse key={i} cx={dx} cy={-22} rx="10" ry="18"
                fill={`url(#${id('goldD')})`} fillOpacity="0.55"
                stroke={`url(#${id('goldD')})`} strokeWidth="1.2"
                transform={`rotate(${(i-2)*12}, ${dx}, -22)`}/>
            ))}
          </g>
          {[148,260,372,484,596,708].map((y,i) => (
            <g key={i}>
              <use href={`#${id('sKalka')}`} x="48" y={y} width="36" height="72" opacity="0.72"/>
              {[0,1,2].map(j => (
                <circle key={j} cx="66" cy={y+72+(j*8)} r="1.8"
                  fill={`url(#${id('goldD')})`} opacity="0.45"/>
              ))}
            </g>
          ))}
          <line x1="110" y1="22" x2="110" y2="878"
            stroke={`url(#${id('goldV')})`} strokeWidth="2" opacity="0.7"/>
          <line x1="116" y1="22" x2="116" y2="878"
            stroke={`url(#${id('goldV')})`} strokeWidth="0.8" opacity="0.4"/>
          {[160,270,390,510,630,750].map((y,i) => {
            const kinds: ('ruby'|'emerald'|'sapphire')[] = ['sapphire','ruby','emerald','sapphire','ruby','emerald'];
            return (
              <g key={i} filter={`url(#${id('gem')})`}
                style={{animation: rm?'none':`tGemTwinkle ${2.6+i*0.25}s ease-in-out ${i*0.42+0.5}s infinite alternate`}}>
                <circle cx="128" cy={y} r="9" fill={gemFill(kinds[i])}/>
                <circle cx="128" cy={y} r="9" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="1.6" opacity="0.9"/>
                <circle cx="128" cy={y} r="12" fill="none" stroke={`url(#${id('goldD')})`} strokeWidth="0.7" opacity="0.55"/>
                <circle cx="124" cy={y-3} r="2.5" fill="#FFFFFF" opacity="0.28"/>
              </g>
            );
          })}
        </g>

        {/* ════════════════════════════════════════════════════════
            L 9 – BOTTOM GOPURAM BORDER  (830–878px)
        ════════════════════════════════════════════════════════ */}
        <g>
          {/* Band fill */}
          <rect x="22" y="830" width="1396" height="48" fill="#2A060D"/>
          <rect x="22" y="830" width="1396" height="48"
            fill={`url(#${id('goldHB')})`} fillOpacity="0.07"/>
          {/* Top edge line */}
          <line x1="22" y1="830" x2="1418" y2="830"
            stroke={`url(#${id('goldHB')})`} strokeWidth="2.2" opacity="0.8"/>
          <line x1="22" y1="835" x2="1418" y2="835"
            stroke={`url(#${id('goldHB')})`} strokeWidth="0.8" opacity="0.4"/>

          {/* Repeating gopuram steps + lotus */}
          {Array.from({length:21}).map((_,i) => {
            const cx = 108 + i * 60;
            return (
              <g key={i} transform={`translate(${cx},854)`} filter={`url(#${id('emboss')})`}>
                {/* 3-step pyramid */}
                {[0,1,2].map(step => (
                  <rect key={step}
                    x={-(24-step*6)} y={-(8+step*9)}
                    width={(24-step*6)*2} height="9"
                    fill={`url(#${id('goldD')})`}
                    fillOpacity={0.35+step*0.1}
                    stroke={`url(#${id('goldD')})`} strokeWidth="0.7"/>
                ))}
                {/* Diamond between steps */}
                <polygon points={`0,-38 ${8},-30 0,-22 ${-8},-30`}
                  fill={`url(#${id('goldD')})`} fillOpacity="0.5"
                  stroke={`url(#${id('goldD')})`} strokeWidth="0.8"/>
                {/* Lotus at base */}
                {[-1,0,1].map(j => (
                  <ellipse key={j} cx={j*8} cy={6}
                    rx="5" ry="10"
                    fill={`url(#${id('goldD')})`} fillOpacity="0.35"
                    stroke={`url(#${id('goldD')})`} strokeWidth="0.7"
                    transform={`rotate(${j*15},${j*8},6)`}/>
                ))}
              </g>
            );
          })}

          {/* Bottom line */}
          <line x1="22" y1="878" x2="1418" y2="878"
            stroke={`url(#${id('goldHB')})`} strokeWidth="1.4" opacity="0.6"/>
        </g>

        {/* ════════════════════════════════════════════════════════
            L 10 – CORNER LOTUS MANDALAS
            Centers placed 55px from each corner so ~70% is visible
        ════════════════════════════════════════════════════════ */}
        {/* Top-left */}
        <g filter={`url(#${id('emboss')})`} opacity="0.85">
          <use href={`#${id('sLotus')}`}
            x="-34" y="-34" width="180" height="180"/>
        </g>
        {/* Top-right */}
        <g filter={`url(#${id('emboss')})`} opacity="0.85">
          <use href={`#${id('sLotus')}`}
            x="1294" y="-34" width="180" height="180"/>
        </g>
        {/* Bottom-left */}
        <g filter={`url(#${id('emboss')})`} opacity="0.78">
          <use href={`#${id('sLotus')}`}
            x="-34" y="754" width="180" height="180"/>
        </g>
        {/* Bottom-right */}
        <g filter={`url(#${id('emboss')})`} opacity="0.78">
          <use href={`#${id('sLotus')}`}
            x="1294" y="754" width="180" height="180"/>
        </g>

        {/* ════════════════════════════════════════════════════════
            L 11 – CORNER KUTHUVILAKKU LAMPS
        ════════════════════════════════════════════════════════ */}
        <g filter={`url(#${id('lamp')})`} opacity="0.8"
          style={{animation: rm?'none':'tLampGlow 3s ease-in-out infinite alternate'}}>
          <use href={`#${id('sLamp')}`} x="138" y="760" width="52" height="80"/>
        </g>
        <g filter={`url(#${id('lamp')})`} opacity="0.8"
          style={{animation: rm?'none':'tLampGlow 3s ease-in-out 1.5s infinite alternate'}}>
          <use href={`#${id('sLamp')}`} x="1250" y="760" width="52" height="80"/>
        </g>

        {/* ════════════════════════════════════════════════════════
            L 12 – DIAGONAL GOLD SHIMMER SWEEP
        ════════════════════════════════════════════════════════ */}
        {!rm && (
          <rect x="-360" y="0" width="440" height="900"
            fill={`url(#${id('sweep')})`}
            transform="skewX(-18)"
            style={{animation:'tSweep 9s ease-in-out infinite'}}/>
        )}

        {/* ════════════════════════════════════════════════════════
            L 13 – EDGE VIGNETTE
        ════════════════════════════════════════════════════════ */}
        <rect width="1440" height="900" fill={`url(#${id('vignet')})`}/>
      </svg>

      {/* ═══════════════════════════════════════════════════════════
          CSS KEYFRAMES
      ═══════════════════════════════════════════════════════════ */}
      <style jsx>{`
        @keyframes tBgMandala {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes tGemTwinkle {
          0%   { opacity: 0.5; }
          100% { opacity: 1;   }
        }
        @keyframes tLampGlow {
          0%   { opacity: 0.5; }
          100% { opacity: 0.92; }
        }
        @keyframes tBellSway {
          0%   { transform: rotate(-7deg); }
          100% { transform: rotate(7deg);  }
        }
        @keyframes tSweep {
          0%   { transform: translateX(-400px) skewX(-18deg); opacity: 0;   }
          6%   { opacity: 1; }
          38%  { transform: translateX(1900px) skewX(-18deg); opacity: 0;   }
          100% { transform: translateX(1900px) skewX(-18deg); opacity: 0;   }
        }
        /* Hide pillars below md */
        @media (max-width: 767px) {
          .md-pillar { display: none; }
        }
      `}</style>
    </div>
  );
};

export default AuthBackdrop;
