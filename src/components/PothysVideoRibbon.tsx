'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface PothysVideoRibbonProps {
  videos: string[];
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

export const PothysVideoRibbon: React.FC<PothysVideoRibbonProps> = ({ videos }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  const [activeFilm, setActiveFilm] = useState<string | null>(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!trackEl || !stageEl || !canvas || videos.length === 0) return;

    const work = videos.map((src, idx) => ({
      title: `Film 0${idx + 1}`,
      src,
    }));

    /* ---------- renderer ---------- */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    /* ---------- ribbon path ---------- */
    let path: THREE.CatmullRomCurve3;
    let PATH_L = 1;
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    const PH0 = -1.5;
    const PH1 = Math.PI * 2 + 1.35;

    function buildPath() {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        const ph = mix(PH0, PH1, t);
        const cs = Math.cos(ph);
        const u = 2 * t - 1;
        // a shallow arc close to the camera, then long runs far behind it
        const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
        const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
        pts.push(
          new THREE.Vector3(
            edge * Math.sin(ph) * depth * 0.561,
            0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
            -depth
          )
        );
      }
      path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      path.arcLengthDivisions = 1500;
      PATH_L = path.getLength();
      pathP.length = pathT.length = 0;
      for (let i = 0; i <= SAMPLES; i++) {
        const u = i / SAMPLES;
        pathP.push(path.getPointAt(u));
        pathT.push(path.getTangentAt(u));
      }
    }

    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    /* ---------- cards ---------- */
    const CARD_W = 2.1;
    const CARD_H = 1.32;
    const GAP = 0.03;
    const STEP = CARD_W + GAP;
    const NX = 28;
    const NY = 3;

    interface GridRect {
      x: number;
      y: number;
      w: number;
      h: number;
      vw: number;
      vh: number;
      c: number;
      r: number;
    }

    const cards = work.map(({ title, src }, i) => {
      const v = document.createElement('video');
      Object.assign(v, {
        crossOrigin: 'anonymous',
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'auto',
        src,
      });
      v.setAttribute('playsinline', '');
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;

      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.018 },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const c = { i, title, src, v, tex, geo, mat, mesh, rect: null as GridRect | null };
      const onLoaded = () => {
        if (!v.videoWidth || !v.videoHeight) return;
        const va = v.videoWidth / v.videoHeight;
        const ca = CARD_W / CARD_H;
        mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
        mat.uniforms.ready.value = 1;
      };
      v.addEventListener('loadeddata', onLoaded);
      return c;
    });

    /* ---------- layout ---------- */
    const GZ = 8;
    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 3;
    let rows = 2;
    let tanH = 0.3153;

    function resize() {
      const rect = stageEl!.getBoundingClientRect();
      W = rect.width || window.innerWidth;
      H = rect.height || window.innerHeight;
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      cols = asp < 0.9 ? 2 : 3;
      rows = asp < 0.9 ? 3 : 2;
    }

    window.addEventListener('resize', resize);
    resize();
    buildPath();

    function grid(i: number): GridRect {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (cols === 3 ? 0.74 : 0.88);
      const gap = gw * 0.017;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / (CARD_W / CARD_H);
      const gh = ch * rows + gap * 1.6 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    }

    /* ---------- scroll ---------- */
    let target = 0;
    let p = 0;
    let isInView = false;

    const readScroll = () => {
      const rect = trackEl.getBoundingClientRect();
      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      target = clamp(-rect.top / maxScroll);
      isInView = rect.bottom > 0 && rect.top < window.innerHeight;
    };
    window.addEventListener('scroll', readScroll, { passive: true });
    readScroll();

    /* ---------- pose ---------- */
    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    function poseRibbon(c: (typeof cards)[number], head: number) {
      const pos = c.geo.attributes.position;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    }

    function poseGrid(c: (typeof cards)[number], q: number) {
      const g = grid(c.i);
      const pos = c.geo.attributes.position;
      const dx = (g.c - (cols - 1) / 2) * 1.2;
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q);
      const oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
      const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    }

    const RIB_A = 0.14;
    const RIB_B = 0.63;

    function renderFrame() {
      const pp = p;
      const rise = 1 - out(span(pp, 0, 0.12));
      const run = mix(-50, 76, span(pp, 0, 0.58));
      if (l1Ref.current) l1Ref.current.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
      if (l2Ref.current) l2Ref.current.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;

      const capA = 1 - span(pp, 0.52, 0.57);
      if (capRef.current) {
        capRef.current.style.opacity = String(capA);
        capRef.current.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
      }

      const intro = 1 - span(pp, 0, 0.05);
      for (const el of [hintRef.current, pagerRef.current, crossRef.current, glowRef.current]) {
        if (el) el.style.opacity = String(intro);
      }

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
        ruleRef.current.style.top = '50%';
      }

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);
      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < cols * rows) {
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
          const q = out(span(pp, st, st + 0.13));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }
      renderer.render(scene, camera);
    }

    /* ---------- hover & click ---------- */
    const onPointerMove = (e: PointerEvent) => {
      const nameEl = nameRef.current;
      if (!nameEl) return;
      const rect = stageEl.getBoundingClientRect();
      let hit: (typeof cards)[number] | null = null;
      if (p > 0.86) {
        const nx = (e.clientX - rect.left) / W - 0.5;
        const ny = 0.5 - (e.clientY - rect.top) / H;
        for (const c of cards) {
          const g = c.rect;
          if (!g) continue;
          const x = nx * g.vw;
          const y = ny * g.vh;
          if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) hit = c;
        }
      }
      nameEl.style.opacity = hit ? '1' : '0';
      stageEl.style.cursor = hit ? 'pointer' : 'default';
      if (hit) {
        nameEl.textContent = hit.title;
        nameEl.style.transform = `translate(${e.clientX - rect.left + 14}px,${e.clientY - rect.top + 16}px)`;
      }
    };

    const onClick = (e: MouseEvent) => {
      if (p <= 0.86) return;
      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / W - 0.5;
      const ny = 0.5 - (e.clientY - rect.top) / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          setActiveFilm(c.src);
          break;
        }
      }
    };

    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('click', onClick);

    /* ---------- loop ---------- */
    let rafId = 0;
    function loop() {
      p += (target - p) * 0.09;
      if (Math.abs(target - p) < 0.00005) p = target;

      for (const c of cards) {
        const shouldPlay = isInView && c.mesh.visible;
        if (shouldPlay && c.v.paused) c.v.play().catch(() => {});
        else if (!shouldPlay && !c.v.paused) c.v.pause();
      }
      renderFrame();
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('click', onClick);
      cards.forEach((c) => {
        c.v.pause();
        c.v.src = '';
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      renderer.dispose();
    };
  }, [videos]);

  return (
    <div
      ref={trackRef}
      id="pothys-ribbon-track"
      className="relative w-full"
      style={{ height: '700vh', background: '#0a0a0b', color: '#f4f1ea' }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 w-full overflow-hidden"
        style={{
          height: '100svh',
          background: '#0a0a0b',
          color: '#f4f1ea',
        }}
      >
        {/* Two-part sliding headline */}
        <h2 aria-label="Heritage in Motion" className="m-0 p-0">
          <div
            ref={l1Ref}
            aria-hidden="true"
            className="absolute left-0 right-0 whitespace-nowrap text-center font-normal leading-none will-change-transform pointer-events-none select-none"
            style={{
              top: 'calc(50% - .98em)',
              fontSize: 'clamp(40px,6.7vw,130px)',
              letterSpacing: '-.055em',
            }}
          >
            <span className="inline-block mr-[15vw]">HERITAGE IN</span>
          </div>
          <div
            ref={l2Ref}
            aria-hidden="true"
            className="absolute left-0 right-0 whitespace-nowrap text-center font-normal leading-none will-change-transform pointer-events-none select-none"
            style={{
              top: 'calc(50% + .03em)',
              fontSize: 'clamp(40px,6.7vw,130px)',
              letterSpacing: '-.055em',
            }}
          >
            <span className="inline-block ml-[15vw]">MOTION</span>
          </div>
        </h2>

        {/* Center caption */}
        <div
          ref={capRef}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[18em] text-center font-medium uppercase pointer-events-none select-none"
          style={{
            fontSize: 'clamp(9px,.74vw,13px)',
            lineHeight: 1.35,
            letterSpacing: '.03em',
            color: '#f4f1ea',
          }}
        >
          Watch Pothys’ official 1080p campaign films showcasing bridal silks, festive drapes, and timeless craftsmanship.
        </div>

        {/* Soft top glow */}
        <div
          ref={glowRef}
          className="absolute left-0 right-0 top-0 h-[42%] pointer-events-none"
          style={{ background: 'linear-gradient(rgba(244,241,234,.1),rgba(244,241,234,0))' }}
        />

        {/* Hairline cross at 37.5% */}
        <div
          ref={crossRef}
          className="absolute left-4 sm:left-8 right-4 sm:right-8 top-[37.5%] h-px pointer-events-none"
          style={{ background: 'rgba(244,241,234,.14)' }}
        >
          <i
            className="absolute left-1/2 -top-[.62em] -ml-[.3em] not-italic font-mono text-[13px] px-[.3em] leading-[1.2]"
            style={{ color: '#8d8b86', background: '#0a0a0b' }}
          >
            +
          </i>
        </div>

        {/* Mid-grid hairline rule */}
        <div
          ref={ruleRef}
          className="absolute left-[3.5vw] right-[3.5vw] top-1/2 h-px origin-left scale-x-0 pointer-events-none"
          style={{ background: 'rgba(244,241,234,.14)' }}
        />

        {/* Three.js WebGL canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Top center hint */}
        <div
          ref={hintRef}
          className="hidden lg:block absolute left-1/2 top-[33px] -translate-x-1/2 font-mono text-[11.5px] tracking-[.06em] pb-[6px] pointer-events-none"
          style={{ color: '#f4f1ea', borderBottom: '1px solid rgba(244,241,234,.14)' }}
        >
          SCROLL TO EXPLORE &nbsp;↓
        </div>

        {/* Top bar */}
        <div className="absolute left-4 sm:left-8 right-4 sm:right-8 top-4 sm:top-[26px] flex items-center pointer-events-none">
          <div className="flex items-center gap-[9px] text-[15px] sm:text-[18px] font-semibold tracking-[.09em]">
            <svg viewBox="0 0 22 18" className="w-[20px] h-[16px] fill-[#f4f1ea]">
              <path d="M11 0l11 18h-6.200L11 9.600 6.200 18H0z" />
            </svg>
            POTHYS FILM &amp; LOOM
          </div>
          <div ref={pagerRef} className="hidden md:flex -mt-[26px] ml-[28px]">
            <span
              className="grid place-items-center w-[44px] h-[50px] border border-t-0 font-mono text-[11px]"
              style={{ borderColor: 'rgba(244,241,234,.14)', color: '#8d8b86' }}
            >
              ←
            </span>
            <span
              className="grid place-items-center w-[44px] h-[50px] border border-t-0 -ml-px font-mono text-[11px]"
              style={{ borderColor: 'rgba(244,241,234,.14)', color: '#8d8b86' }}
            >
              →
            </span>
          </div>
          <div className="ml-auto flex items-center gap-[7px]">
            <span
              className="flex items-center gap-[9px] h-[32px] px-[15px] rounded-full text-[11px] font-medium tracking-[.06em]"
              style={{ border: '1px solid rgba(244,241,234,.55)', color: '#f4f1ea' }}
            >
              <i className="w-[6px] h-[6px] rounded-full bg-current" />
              1080P REEL
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="absolute left-4 sm:left-8 right-4 sm:right-8 bottom-4 sm:bottom-[26px] grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end text-[11px] sm:text-[12.5px] leading-[1.35] pointer-events-none">
          <p className="max-w-[24em]" style={{ color: '#f4f1ea' }}>
            Watch Pothys’ official 1080p campaign films showcasing bridal silks, festive drapes, and timeless craftsmanship.
          </p>
          <div className="hidden sm:block font-mono text-[11.5px] tracking-[.06em]">
            BRIDAL SILKS<span className="mx-[.9em]" style={{ color: '#8d8b86' }}>/</span>
            FESTIVE DRAPES<span className="mx-[.9em]" style={{ color: '#8d8b86' }}>/</span>
            HANDLOOM<span className="mx-[.9em]" style={{ color: '#8d8b86' }}>/</span>
            CAMPAIGN FILMS
          </div>
          <div className="hidden sm:flex justify-self-end gap-[12px] items-center font-mono text-[11.5px] tracking-[.06em]">
            <span>HERITAGE IN MOTION</span>
            <span className="w-[22px] h-px bg-[#f4f1ea]" />
          </div>
        </div>

        {/* Hover film pill */}
        <div
          ref={nameRef}
          className="absolute left-0 top-0 px-[11px] py-[6px] rounded-full text-[11.5px] font-semibold tracking-[.04em] pointer-events-none opacity-0 transition-opacity duration-150 whitespace-nowrap"
          style={{ background: '#f4f1ea', color: '#0a0a0b' }}
        />
      </div>

      {/* Fullscreen film preview modal when clicking a landed card */}
      {activeFilm && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveFilm(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black border border-white/20 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <video src={activeFilm} controls autoPlay playsInline className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setActiveFilm(null)}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#f4f1ea] text-[#0a0a0b] text-xs font-semibold tracking-wider cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
