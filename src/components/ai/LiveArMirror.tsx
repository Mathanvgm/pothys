'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Download, RefreshCw, Sparkles } from 'lucide-react';
import {
  getVideoFaceLandmarker,
  prepareGarmentCutoutForAR,
  type GarmentCutoutAR,
} from '@/lib/ai/arMirror';
import type { BodySizeCode, HeightProfile } from '@/lib/ai/bodyToneAndSize';

export interface LiveArMirrorProps {
  cutoutSrc: string;
  productTitle: string;
  size: BodySizeCode;
  heightProfile: HeightProfile;
  onChangeSize: (sz: BodySizeCode) => void;
  onChangeHeight: (ht: HeightProfile) => void;
  onFallbackRoom: () => void;
  onToast: (msg: string) => void;
}

const SIZE_SCALE_MAP: Record<BodySizeCode, number> = {
  XS: 0.88,
  S: 0.94,
  M: 1.0,
  L: 1.06,
  XL: 1.12,
  XXL: 1.18,
};

const HEIGHT_SCALE_MAP: Record<HeightProfile, number> = {
  Petite: 0.94,
  Average: 1.0,
  Tall: 1.06,
};

export const LiveArMirror: React.FC<LiveArMirrorProps> = ({
  cutoutSrc,
  productTitle,
  size,
  heightProfile,
  onChangeSize,
  onChangeHeight,
  onFallbackRoom,
  onToast,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const garmentImgRef = useRef<HTMLImageElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const garmentCacheRef = useRef<Map<string, GarmentCutoutAR>>(new Map());

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [trackingFace, setTrackingFace] = useState(false);
  const [garmentAR, setGarmentAR] = useState<GarmentCutoutAR | null>(null);
  const [preparingGarment, setPreparingGarment] = useState(false);

  // Smooth pose state in refs to avoid React re-renders on every animation frame
  const smoothPoseRef = useRef({
    initialized: false,
    ax: 0,
    ay: 0,
    width: 320,
    height: 480,
    angle: 0,
  });

  const manualOffsetRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag when interacting with the background/garment, not control buttons
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX - manualOffsetRef.current.x,
      y: e.clientY - manualOffsetRef.current.y,
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    manualOffsetRef.current = {
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
  };
  const sizeScaleRef = useRef(SIZE_SCALE_MAP[size]);
  const heightScaleRef = useRef(HEIGHT_SCALE_MAP[heightProfile]);
  sizeScaleRef.current = SIZE_SCALE_MAP[size];
  heightScaleRef.current = HEIGHT_SCALE_MAP[heightProfile];

  // Prepare headless garment cutout for AR overlay
  useEffect(() => {
    let cancelled = false;
    const cached = garmentCacheRef.current.get(cutoutSrc);
    if (cached) {
      setGarmentAR(cached);
      return;
    }

    setPreparingGarment(true);
    prepareGarmentCutoutForAR(cutoutSrc)
      .then((res) => {
        if (cancelled) return;
        garmentCacheRef.current.set(cutoutSrc, res);
        setGarmentAR(res);
      })
      .catch(() => {
        if (!cancelled) {
          setGarmentAR({
            garmentUrl: cutoutSrc,
            anchorXNorm: 0.5,
            anchorYNorm: 0.16,
            shoulderWidthNorm: 0.44,
            width: 800,
            height: 1200,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setPreparingGarment(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cutoutSrc]);

  // Start live webcam stream
  useEffect(() => {
    let active = true;
    setCameraError(null);
    setCameraReady(false);

    if (!navigator?.mediaDevices?.getUserMedia) {
      setCameraError('Live camera is not supported in this browser.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current
            .play()
            .then(() => {
              if (active) setCameraReady(true);
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        if (active) {
          setCameraError('Camera permission denied or unavailable. Switch to AR Room view anytime.');
        }
      });

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode]);

  // Real-time MediaPipe FaceLandmarker VIDEO tracking loop
  useEffect(() => {
    if (!cameraReady || !garmentAR) return;
    let cancelled = false;
    let rafId = 0;
    let lastVideoTime = -1;

    (async () => {
      const landmarker = await getVideoFaceLandmarker();
      if (cancelled) return;

      const tick = () => {
        if (cancelled) return;
        const video = videoRef.current;
        const container = containerRef.current;
        const imgEl = garmentImgRef.current;

        if (video && container && imgEl && video.readyState >= 2 && video.videoWidth > 0) {
          const now = performance.now();
          if (video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const res = landmarker.detectForVideo(video, now);
            const lm = res.faceLandmarks?.[0];

            const cw = container.clientWidth;
            const ch = container.clientHeight;
            const vw = video.videoWidth;
            const vh = video.videoHeight;

            // Compute object-cover transform mapping normalized video coords -> container px
            const coverScale = Math.max(cw / vw, ch / vh);
            const renderedW = vw * coverScale;
            const renderedH = vh * coverScale;
            const offsetX = (cw - renderedW) * 0.5;
            const offsetY = (ch - renderedH) * 0.5;
            const mirror = facingMode === 'user';

            if (lm && lm.length >= 468) {
              setTrackingFace((prev) => (prev ? prev : true));
              const mapPt = (pt: { x: number; y: number }) => ({
                x: offsetX + (mirror ? 1 - pt.x : pt.x) * renderedW,
                y: offsetY + pt.y * renderedH,
              });

              const chin = mapPt(lm[152]);
              const forehead = mapPt(lm[10]);
              const leftCheek = mapPt(lm[234]);
              const rightCheek = mapPt(lm[454]);
              const leftEye = mapPt(lm[33]);
              const rightEye = mapPt(lm[263]);

              const userFaceW = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
              const userFaceH = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

              // Anchor slightly below chin on the collarbone
              const targetAx = chin.x;
              const targetAy = chin.y + userFaceH * 0.09;

              const targetShoulderPx = userFaceW * 2.75 * sizeScaleRef.current;
              const targetW = targetShoulderPx / Math.max(0.15, garmentAR.shoulderWidthNorm);
              const aspect = garmentAR.height / Math.max(1, garmentAR.width);
              const targetH = targetW * aspect * heightScaleRef.current;

              // Subtle torso roll angle from eye line
              const dx = rightEye.x - leftEye.x;
              const dy = rightEye.y - leftEye.y;
              const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
              const clampedAngle = Math.max(-18, Math.min(18, mirror ? rawAngle : rawAngle));

              const s = smoothPoseRef.current;
              if (!s.initialized) {
                s.ax = targetAx;
                s.ay = targetAy;
                s.width = targetW;
                s.height = targetH;
                s.angle = clampedAngle;
                s.initialized = true;
              } else {
                const alpha = 0.32;
                s.ax += (targetAx - s.ax) * alpha;
                s.ay += (targetAy - s.ay) * alpha;
                s.width += (targetW - s.width) * alpha;
                s.height += (targetH - s.height) * alpha;
                s.angle += (clampedAngle - s.angle) * alpha;
              }

              const leftPx = s.ax - s.width * garmentAR.anchorXNorm;
              const topPx = s.ay - s.height * garmentAR.anchorYNorm;

              imgEl.style.width = `${s.width}px`;
              imgEl.style.height = `${s.height}px`;
              imgEl.style.transformOrigin = `${garmentAR.anchorXNorm * 100}% ${garmentAR.anchorYNorm * 100}%`;
              imgEl.style.transform = `translate3d(${leftPx}px, ${topPx}px, 0) rotate(${s.angle * 0.55}deg)`;
              imgEl.style.opacity = '1';
            } else {
              setTrackingFace((prev) => (prev ? false : prev));
              // Center fallback pose with manual drag adjustment so user can position it anywhere
              const fallbackW = Math.min(cw * 0.55, 380) * sizeScaleRef.current;
              const aspect = garmentAR.height / Math.max(1, garmentAR.width);
              const fallbackH = fallbackW * aspect * heightScaleRef.current;
              const leftPx = cw * 0.5 - fallbackW * garmentAR.anchorXNorm + manualOffsetRef.current.x;
              const topPx = ch * 0.30 - fallbackH * garmentAR.anchorYNorm + manualOffsetRef.current.y;

              imgEl.style.width = `${fallbackW}px`;
              imgEl.style.height = `${fallbackH}px`;
              imgEl.style.transform = `translate3d(${leftPx}px, ${topPx}px, 0)`;
              imgEl.style.opacity = '1';
            }
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    })();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [cameraReady, garmentAR, facingMode]);

  // Capture high-res snapshot combining mirrored camera frame + live garment overlay
  const handleSnapshot = useCallback(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    const imgEl = garmentImgRef.current;
    if (!video || !container || !imgEl || !garmentAR) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const coverScale = Math.max(cw / vw, ch / vh);
    const renderedW = vw * coverScale;
    const renderedH = vh * coverScale;
    const offsetX = (cw - renderedW) * 0.5;
    const offsetY = (ch - renderedH) * 0.5;

    ctx.save();
    if (facingMode === 'user') {
      ctx.translate(cw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, cw - offsetX - renderedW, offsetY, renderedW, renderedH);
    } else {
      ctx.drawImage(video, offsetX, offsetY, renderedW, renderedH);
    }
    ctx.restore();

    const s = smoothPoseRef.current;
    const drawW = s.initialized ? s.width : imgEl.clientWidth;
    const drawH = s.initialized ? s.height : imgEl.clientHeight;
    const ax = s.initialized ? s.ax : cw * 0.5;
    const ay = s.initialized ? s.ay : ch * 0.34;
    const angleRad = ((s.initialized ? s.angle * 0.55 : 0) * Math.PI) / 180;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angleRad);
    ctx.drawImage(
      imgEl,
      -drawW * garmentAR.anchorXNorm,
      -drawH * garmentAR.anchorYNorm,
      drawW,
      drawH
    );
    ctx.restore();

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pothys-ar-tryon-${Date.now()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onToast('AR Try-On snapshot saved!');
    }, 'image/png', 0.95);
  }, [facingMode, garmentAR, onToast]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="fixed inset-0 z-[5] overflow-hidden bg-[#0e0c0b] touch-none select-none cursor-grab active:cursor-grabbing"
    >
      {/* Live Camera Feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: facingMode === 'user' ? 'scaleX(-1)' : undefined,
        }}
      />

      {/* Headless Live-Tracked Saree / Garment Overlay */}
      {garmentAR && !cameraError && (
        <img
          ref={garmentImgRef}
          src={garmentAR.garmentUrl}
          alt={productTitle}
          draggable={false}
          className="pointer-events-none absolute top-0 left-0 will-change-transform select-none"
          style={{
            opacity: 0,
            transition: 'opacity 220ms ease',
            filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.35))',
          }}
        />
      )}

      {/* Subtle AR Viewfinder Brackets */}
      <span className="ar-bracket ar-tl" style={{ opacity: 0.7 }} />
      <span className="ar-bracket ar-tr" style={{ opacity: 0.7 }} />
      <span className="ar-bracket ar-bl" style={{ opacity: 0.7 }} />
      <span className="ar-bracket ar-br" style={{ opacity: 0.7 }} />

      {/* Top Left Live AR Status Pill */}
      <div className="fixed top-4 left-16 sm:left-24 z-30 flex items-center gap-2 rounded-full bg-black/65 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[11px] font-medium text-white shadow-xl max-w-[calc(100vw-140px)] select-none">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            trackingFace ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
          }`}
        />
        <span className="truncate">
          {cameraError
            ? 'Camera Unavailable'
            : preparingGarment
            ? 'Preparing AR drape…'
            : trackingFace
            ? 'Live AR Mirror · Tracking'
            : 'Stand back or drag drape to position'}
        </span>
      </div>

      {/* Camera Error / Fallback Overlay */}
      {cameraError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/75 p-6">
          <div className="max-w-sm rounded-2xl bg-[#191614] border border-white/15 p-6 text-center text-white space-y-4 shadow-2xl">
            <Camera className="w-9 h-9 mx-auto text-[#E5C158]" />
            <p className="text-sm font-medium">{cameraError}</p>
            <button
              type="button"
              onClick={onFallbackRoom}
              className="px-5 py-2.5 rounded-full bg-[#E5C158] text-[#151515] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Switch to Virtual Room AR
            </button>
          </div>
        </div>
      )}

      {/* Bottom AR Fit & Capture Control Bar */}
      {!cameraError && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 px-4 py-2 text-[11px] text-white shadow-2xl max-w-[94vw]">
          <div className="flex items-center gap-1 pr-2 border-r border-white/15">
            <span className="text-white/60 mr-1">Fit:</span>
            {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as BodySizeCode[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeSize(sz)}
                className={`px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                  size === sz ? 'bg-[#E5C158] text-[#151515]' : 'hover:bg-white/15 text-white/80'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 pr-2 border-r border-white/15">
            {(['Petite', 'Average', 'Tall'] as HeightProfile[]).map((ht) => (
              <button
                key={ht}
                type="button"
                onClick={() => onChangeHeight(ht)}
                className={`px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                  heightProfile === ht
                    ? 'bg-[#E5C158] text-[#151515]'
                    : 'hover:bg-white/15 text-white/80'
                }`}
              >
                {ht}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              manualOffsetRef.current = { x: 0, y: 0 };
              onToast('Drape position centered');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer text-[10px]"
            title="Reset position"
          >
            <span>Center</span>
          </button>

          <button
            type="button"
            onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Switch camera"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Flip</span>
          </button>

          <button
            type="button"
            onClick={handleSnapshot}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5C158] hover:bg-[#d6b147] text-[#151515] font-bold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save Look</span>
          </button>

          <button
            type="button"
            onClick={onFallbackRoom}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Room View</span>
          </button>
        </div>
      )}
    </div>
  );
};
