'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { assetPath } from '@/lib/assetPath';
import {
  ArrowLeft,
  Camera,
  Plus,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { removeImageBackground } from '@/lib/ai/removeBg';
import { swapFaceAndMatchBody } from '@/lib/ai/faceSwap';
import { LiveArMirror } from './LiveArMirror';
import type {
  BodySizeCode,
  BodyToneAndSizeProfile,
  HeightProfile,
} from '@/lib/ai/bodyToneAndSize';

export interface TryWithAiProps {
  productId?: string;
  productTitle?: string;
  productImages?: string[];
  initialImageIndex?: number;
}

const FALLBACK_SAREE_IMAGE = assetPath('/assets/images/categories/bridal-collection.jpg');

/**
 * Interactive saree try-on stage matching the minimal Image 2 layout:
 * floating left action rail, 3D/AR toggle, right thumbnail strip, and static pedestal.
 * Automatically removes saree background and maps an uploaded girl's face onto the saree model.
 */
export const TryWithAi: React.FC<TryWithAiProps> = ({
  productId,
  productTitle = 'Handloom Silk Saree',
  productImages = [],
  initialImageIndex = 0,
}) => {
  const router = useRouter();

  const [sessionProduct, setSessionProduct] = useState<{
    id?: string;
    title?: string;
    images?: string[];
  } | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('snehalayaa:try-with-ai');
      if (!raw) {
        setSessionProduct(null);
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && (!productId || parsed.id === productId)) {
        setSessionProduct(parsed);
      } else {
        setSessionProduct(null);
      }
    } catch {
      setSessionProduct(null);
    }
  }, [productId]);

  const effectiveTitle = sessionProduct?.title || productTitle;

  const sareeImages = useMemo(() => {
    const source =
      sessionProduct?.images && sessionProduct.images.length > 0
        ? sessionProduct.images
        : productImages;
    const clean = source.filter(Boolean);
    return clean.length > 0 ? clean : [FALLBACK_SAREE_IMAGE];
  }, [productImages, sessionProduct]);

  const safeInitialIdx =
    initialImageIndex >= 0 && initialImageIndex < sareeImages.length ? initialImageIndex : 0;

  const [activeIndex, setActiveIndex] = useState(safeInitialIdx);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [useUploadedFace, setUseUploadedFace] = useState(false);
  const [swappedResults, setSwappedResults] = useState<Record<string, string>>({});
  const [swappingFace, setSwappingFace] = useState(false);
  const [arMode, setArMode] = useState(false);
  const [arLiveMirror, setArLiveMirror] = useState(true);
  const [arSize, setArSize] = useState<BodySizeCode>('M');
  const [arHeight, setArHeight] = useState<HeightProfile>('Average');
  const [arSweepKey, setArSweepKey] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [glintKey, setGlintKey] = useState(0);
  const [cutouts, setCutouts] = useState<Record<string, string>>({});
  const [failedBg, setFailedBg] = useState<Record<string, boolean>>({});
  const [processingKey, setProcessingKey] = useState<string | null>(null);
  const [processingPct, setProcessingPct] = useState(0);
  const [bodyProfile, setBodyProfile] = useState<BodyToneAndSizeProfile | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cutoutsRef = useRef<Record<string, string>>({});
  const swappedRef = useRef<Record<string, string>>({});
  const noFaceAnglesRef = useRef<Set<string>>(new Set());
  const inFlightRef = useRef<Set<string>>(new Set());
  const failedRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setActiveIndex(safeInitialIdx);
  }, [safeInitialIdx]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      Object.values(cutoutsRef.current).forEach((u) => URL.revokeObjectURL(u));
      cutoutsRef.current = {};
      Object.values(swappedRef.current).forEach((u) => URL.revokeObjectURL(u));
      swappedRef.current = {};
      noFaceAnglesRef.current.clear();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedPhoto) URL.revokeObjectURL(uploadedPhoto);
    };
  }, [uploadedPhoto]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const triggerGlint = useCallback(() => {
    setGlintKey((k) => k + 1);
  }, []);

  const ensureCutoutForSrc = useCallback(
    async (src: string, showSpinner = false) => {
      if (!src || cutoutsRef.current[src] || inFlightRef.current.has(src) || failedRef.current.has(src)) {
        return;
      }
      inFlightRef.current.add(src);
      if (showSpinner && mountedRef.current) {
        setProcessingKey(src);
        setProcessingPct(5);
      }

      try {
        const cutoutUrl = await removeImageBackground(src, (pct) => {
          if (showSpinner && mountedRef.current) {
            setProcessingPct(pct);
          }
        });
        if (!mountedRef.current) {
          URL.revokeObjectURL(cutoutUrl);
          return;
        }
        cutoutsRef.current[src] = cutoutUrl;
        setCutouts((prev) => ({ ...prev, [src]: cutoutUrl }));
        if (showSpinner) triggerGlint();
      } catch {
        failedRef.current.add(src);
        if (mountedRef.current) {
          setFailedBg((prev) => ({ ...prev, [src]: true }));
        }
        if (showSpinner && mountedRef.current) {
          showToast('Showing original image (background removal unavailable)');
        }
      } finally {
        inFlightRef.current.delete(src);
        if (showSpinner && mountedRef.current) {
          setProcessingKey((cur) => (cur === src ? null : cur));
        }
      }
    },
    [showToast, triggerGlint]
  );

  // Remove background on active saree view first, then warm remaining angles
  useEffect(() => {
    let cancelled = false;
    const primary = sareeImages[activeIndex];
    if (!primary) return;

    (async () => {
      await ensureCutoutForSrc(primary, true);
      for (const img of sareeImages.slice(0, 4)) {
        if (cancelled) break;
        if (img !== primary) {
          await ensureCutoutForSrc(img, false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeIndex, sareeImages, ensureCutoutForSrc]);

  const rawSareeSrc = sareeImages[activeIndex] || sareeImages[0];
  const activeCutoutSrc = cutouts[rawSareeSrc];
  const swapTargetSrc = activeCutoutSrc || (failedBg[rawSareeSrc] ? rawSareeSrc : undefined);

  // Manage live camera stream when camera modal is open
  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!cameraOpen) {
      stopCameraStream();
      return;
    }
    let active = true;
    setCameraError(null);

    if (!navigator?.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 960 },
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
          videoRef.current.play().catch(() => {});
        }
      })
      .catch(() => {
        if (active) {
          setCameraError('Could not access camera. Please allow camera permission and try again.');
        }
      });

    return () => {
      active = false;
      stopCameraStream();
    };
  }, [cameraOpen, facingMode, stopCameraStream]);

  // Whenever an uploaded/captured photo is active and the saree view is ready,
  // swap face (identity, proportions, eye shape), blend hair, match body skin tone & size
  useEffect(() => {
    if (!useUploadedFace || !uploadedFile || !swapTargetSrc) return;
    if (swappedRef.current[swapTargetSrc] || noFaceAnglesRef.current.has(swapTargetSrc)) return;

    let cancelled = false;
    setSwappingFace(true);

    (async () => {
      try {
        const { url: resultUrl, profile } = await swapFaceAndMatchBody(uploadedFile, swapTargetSrc);
        if (cancelled || !mountedRef.current) {
          URL.revokeObjectURL(resultUrl);
          return;
        }
        swappedRef.current[swapTargetSrc] = resultUrl;
        setSwappedResults((prev) => ({ ...prev, [swapTargetSrc]: resultUrl }));
        setBodyProfile(profile);
        triggerGlint();
        showToast(`Matched face, ${profile.toneLabel} tone & ${profile.size} fit`);
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        const code = err instanceof Error ? err.message : '';
        if (code === 'NO_FACE_UPLOADED') {
          showToast('No face detected in photo — try a clearer front portrait');
          setUseUploadedFace(false);
        } else if (code === 'NO_FACE_MODEL') {
          noFaceAnglesRef.current.add(swapTargetSrc);
          showToast('No face detected in this saree angle');
        } else {
          showToast('Could not blend face on this view');
          setUseUploadedFace(false);
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setSwappingFace(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [useUploadedFace, uploadedFile, swapTargetSrc, showToast, triggerGlint]);

  const handlePhotoUpload = (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a JPG, PNG, or WebP image');
      return;
    }

    // Revoke previous swapped face outputs before loading new uploaded photo
    Object.values(swappedRef.current).forEach((u) => URL.revokeObjectURL(u));
    swappedRef.current = {};
    noFaceAnglesRef.current.clear();
    setSwappedResults({});

    const previewUrl = URL.createObjectURL(file);
    setUploadedPhoto(previewUrl);
    setUploadedFile(file);
    setUseUploadedFace(true);
    showToast('Matching face, hair, body tone & size…');
  };

  const handleCaptureFromCamera = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const captured = new File([blob], `camera-tryon-${Date.now()}.png`, { type: 'image/png' });
        setCameraOpen(false);
        handlePhotoUpload(captured);
      },
      'image/png',
      0.95
    );
  };

  const updateBodySize = (size: BodySizeCode) => {
    setArSize(size);
    const map: Record<BodySizeCode, number> = {
      XS: 0.92,
      S: 0.96,
      M: 1.0,
      L: 1.05,
      XL: 1.1,
      XXL: 1.15,
    };
    setBodyProfile((prev) =>
      prev ? { ...prev, size, scaleX: map[size] } : prev
    );
  };

  const updateHeightProfile = (heightProfile: HeightProfile) => {
    setArHeight(heightProfile);
    const map: Record<HeightProfile, number> = {
      Petite: 0.94,
      Average: 1.0,
      Tall: 1.06,
    };
    setBodyProfile((prev) =>
      prev ? { ...prev, heightProfile, scaleY: map[heightProfile] } : prev
    );
  };

  const handleBack = () => {
    if (productId) {
      router.push(`/product/${encodeURIComponent(productId)}`);
    } else {
      router.back();
    }
  };

  const handleToggleMode = (wantAr: boolean) => {
    if (wantAr === arMode) return;
    setArMode(wantAr);
    if (wantAr) {
      setArLiveMirror(true);
      setArSweepKey((k) => k + 1);
      showToast('Live AR Mirror · move in front of camera');
    } else {
      showToast('3D studio preview');
    }
  };

  const cutoutSareeSrc = activeCutoutSrc || rawSareeSrc;
  const swappedSrc = swapTargetSrc ? swappedResults[swapTargetSrc] : undefined;
  const mainPreviewSrc = useUploadedFace && swappedSrc ? swappedSrc : cutoutSareeSrc;

  const isRemovingActiveBg = processingKey === rawSareeSrc && !activeCutoutSrc;
  const isBusy = isRemovingActiveBg || swappingFace;

  return (
    <div className="try-stage-root">
      <style>{`
        .try-stage-root {
          --page: #efede9;
          --panel: #fbfaf8;
          --ink: #151515;
          --ink-2: #5e5c58;
          --mute: #9b9892;
          height: 100vh;
          width: 100%;
          background: var(--page);
          color: var(--ink);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow: hidden;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          user-select: none;
        }
        .try-stage-root #toast {
          position: fixed;
          top: 18px;
          left: 50%;
          transform: translate(-50%, -14px) scale(.94);
          background: var(--ink);
          color: #fff;
          font-size: 12px;
          font-weight: 500;
          padding: 8px 16px;
          border-radius: 999px;
          box-shadow: 0 10px 28px -8px rgba(0,0,0,.35);
          opacity: 0;
          pointer-events: none;
          z-index: 1000;
          white-space: nowrap;
          transition: opacity .25s ease, transform .35s cubic-bezier(.34,1.56,.64,1);
        }
        .try-stage-root #toast.show {
          opacity: 1;
          transform: translate(-50%, 0) scale(1);
        }
        .try-stage-root #stage {
          position: relative;
          width: 100%;
          max-width: 780px;
          height: 100vh;
          min-width: 0;
        }
        .try-stage-root #arRoom {
          position: absolute;
          left: 3%;
          right: 3%;
          top: 2.6vh;
          bottom: 3.4vh;
          border-radius: 18px;
          overflow: hidden;
          opacity: 0;
          transform: scale(1.03);
          pointer-events: none;
          transition: opacity .45s ease, transform .55s cubic-bezier(.22,1,.36,1);
          z-index: 1;
        }
        .try-stage-root #arRoom.on {
          opacity: 1;
          transform: scale(1);
        }
        .try-stage-root #arRoom img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .try-stage-root .ar-bracket {
          position: absolute;
          width: 20px;
          height: 20px;
          border-color: rgba(255,255,255,.9);
          border-style: solid;
          border-width: 0;
          opacity: 0;
          transition: opacity .35s ease .12s;
        }
        .try-stage-root #arRoom.on .ar-bracket { opacity: 1; }
        .try-stage-root .ar-tl { top: 14px; left: 14px; border-top-width: 2px; border-left-width: 2px; border-top-left-radius: 4px; }
        .try-stage-root .ar-tr { top: 14px; right: 14px; border-top-width: 2px; border-right-width: 2px; border-top-right-radius: 4px; }
        .try-stage-root .ar-bl { bottom: 14px; left: 14px; border-bottom-width: 2px; border-left-width: 2px; border-bottom-left-radius: 4px; }
        .try-stage-root .ar-br { bottom: 14px; right: 14px; border-bottom-width: 2px; border-right-width: 2px; border-bottom-right-radius: 4px; }
        .try-stage-root #arScan {
          position: absolute;
          left: 0;
          right: 0;
          top: -4px;
          height: 2px;
          background: #fff;
          box-shadow: 0 0 14px 4px rgba(255,255,255,.85);
          animation: arSweep 1.05s cubic-bezier(.4,0,.2,1) forwards;
        }
        @keyframes arSweep {
          0% { top: 0%; opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .try-stage-root .ar-badge {
          position: absolute;
          bottom: 14px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 7px;
          background: rgba(21,21,21,.72);
          backdrop-filter: blur(6px);
          color: #fff;
          font-size: 11px;
          font-weight: 500;
          padding: 5px 12px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .try-stage-root .ar-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #ff453a;
          animation: arPulse 1.4s ease-in-out infinite;
        }
        @keyframes arPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: .45; transform: scale(.8); }
        }

        /* 3D / AR Toggle */
        .try-stage-root #modeToggle {
          position: absolute;
          right: 28px;
          top: 4vh;
          display: flex;
          align-items: center;
          background: var(--panel);
          border-radius: 999px;
          padding: 3px;
          box-shadow: 0 2px 10px -2px rgba(40,30,20,.14);
          z-index: 15;
        }
        .try-stage-root #modePill {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 34px;
          height: calc(100% - 6px);
          border-radius: 999px;
          background: var(--ink);
          transition: transform .34s cubic-bezier(.34,1.3,.64,1);
        }
        .try-stage-root #modeToggle.ar #modePill { transform: translateX(34px); }
        .try-stage-root .mode-opt {
          position: relative;
          z-index: 1;
          width: 34px;
          height: 24px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .03em;
          color: var(--ink-2);
          transition: color .25s;
          cursor: pointer;
        }
        .try-stage-root .mode-opt.active { color: #fff; }

        /* Left Rail */
        .try-stage-root #rail {
          position: absolute;
          left: 28px;
          top: 8.6vh;
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 1.4vh, 12px);
          z-index: 15;
        }
        .try-stage-root .rail-item {
          position: relative;
          display: flex;
          align-items: center;
        }
        .try-stage-root .rail-btn {
          width: clamp(36px, 5.2vh, 42px);
          height: clamp(36px, 5.2vh, 42px);
          border-radius: 50%;
          background: var(--panel);
          color: var(--ink);
          box-shadow: 0 2px 10px -2px rgba(40,30,20,.14);
          display: grid;
          place-items: center;
          transition: transform .24s cubic-bezier(.34,1.56,.64,1), background-color .2s, color .2s, opacity .2s;
          cursor: pointer;
        }
        .try-stage-root .rail-btn:hover:not(:disabled) { transform: scale(1.08); }
        .try-stage-root .rail-btn.active { background: var(--ink); color: #fff; }
        .try-stage-root .rail-btn:disabled { opacity: .4; cursor: default; }
        .try-stage-root .rail-tip {
          position: absolute;
          left: calc(100% + 10px);
          background: var(--ink);
          color: #fff;
          font-size: 11px;
          font-weight: 500;
          padding: 5px 10px;
          border-radius: 999px;
          white-space: nowrap;
          opacity: 0;
          transform: translateX(-4px);
          pointer-events: none;
          transition: opacity .18s, transform .22s ease;
          box-shadow: 0 6px 16px -6px rgba(0,0,0,.3);
        }
        .try-stage-root .rail-item:hover .rail-tip {
          opacity: 1;
          transform: translateX(0);
        }

        /* Right Strip */
        .try-stage-root #strip {
          position: absolute;
          right: 28px;
          top: 10.8vh;
          background: var(--panel);
          border-radius: 12px;
          padding: 6px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          box-shadow: 0 2px 14px -4px rgba(40,30,20,.14);
          z-index: 15;
        }
        .try-stage-root .strip-item {
          width: clamp(44px, 4.4vw, 58px);
          aspect-ratio: 523 / 537;
          border-radius: 8px;
          overflow: hidden;
          border: 1.5px solid transparent;
          background: #ebe9e5;
          transition: border-color .2s, transform .2s;
          padding: 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .try-stage-root .strip-item:hover,
        .try-stage-root .strip-item.hl {
          border-color: var(--ink);
        }
        .try-stage-root .strip-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
        }
        .try-stage-root .strip-upload {
          width: clamp(44px, 4.4vw, 58px);
          padding: 7px 4px;
          border-radius: 8px;
          border: 1.5px dashed #c8c2b8;
          background: #f5f2ec;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          font-size: 9.5px;
          font-weight: 600;
          letter-spacing: .02em;
          cursor: pointer;
          transition: border-color .2s, background-color .2s;
        }
        .try-stage-root .strip-upload:hover {
          border-color: var(--ink);
          background: #fff;
        }

        /* Figure & Pedestal */
        .try-stage-root #figure {
          position: absolute;
          left: 50%;
          top: 3.6vh;
          height: 85.5vh;
          aspect-ratio: 1360 / 2048;
          max-width: calc(100vw - 160px);
          transform: translateX(-50%);
          z-index: 5;
        }
        .try-stage-root #tt {
          position: absolute;
          left: 50%;
          width: 112%;
          height: calc(85.5vh * 1360 / 2048 * 1.12 / 3.3);
          top: calc(98.6% - 0.40 * (85.5vh * 1360 / 2048 * 1.12 / 3.3));
          transform: translateX(-50%);
          pointer-events: none;
        }
        .try-stage-root .tt-side {
          position: absolute;
          inset: 16% 0 0 0;
          border-radius: 50%;
          background: linear-gradient(#e2dfda, #d3cfc8);
        }
        .try-stage-root .tt-top {
          position: absolute;
          inset: 0 0 16% 0;
          border-radius: 50%;
          background: radial-gradient(ellipse at 50% 38%, #fdfcfb, #f3f1ee 60%, #e7e4df);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.9);
        }
        .try-stage-root .tt-ring {
          position: absolute;
          inset: 8% 4% 22% 4%;
          width: 92%;
          height: 70%;
          overflow: visible;
          pointer-events: none;
        }
        .try-stage-root .tt-ring ellipse {
          fill: none;
          stroke: rgba(0,0,0,.13);
          stroke-width: 1.25;
          stroke-dasharray: 3 5;
        }
        .try-stage-root #shadow {
          position: absolute;
          top: 96.6%;
          left: 50%;
          width: 46%;
          height: 4.2%;
          transform: translateX(-50%);
          border-radius: 50%;
          background: radial-gradient(rgba(0,0,0,.26), transparent 72%);
          filter: blur(2px);
          pointer-events: none;
        }
        .try-stage-root #body {
          position: relative;
          width: 100%;
          height: 97%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .try-stage-root #spin {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          background: transparent;
        }
        .try-stage-root .cutout-girl {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: bottom center;
          filter: drop-shadow(0 16px 24px rgba(0,0,0,.18));
          transition: opacity .25s ease;
        }
        .try-stage-root #glint {
          position: absolute;
          left: 8%;
          right: 8%;
          height: 2px;
          background: #fff;
          box-shadow: 0 0 12px 3px rgba(255,255,255,.95), 0 0 24px 6px rgba(255,255,255,.55);
          border-radius: 2px;
          opacity: 0;
          pointer-events: none;
          animation: glintSweep .68s cubic-bezier(.4,0,.2,1) forwards;
        }
        @keyframes glintSweep {
          0% { top: 8%; opacity: 0; }
          20% { opacity: 1; }
          85% { opacity: 1; }
          100% { top: 96%; opacity: 0; }
        }
        @media (max-width: 640px) {
          .try-stage-root #rail { left: 12px; top: 16px; }
          .try-stage-root #modeToggle { right: 12px; top: 16px; }
          .try-stage-root #strip { right: 12px; top: 64px; }
          .try-stage-root #figure {
            height: 74vh;
            top: 9vh;
            max-width: calc(100vw - 130px);
          }
          .try-stage-root #tt {
            height: calc(74vh * 1360 / 2048 * 1.12 / 3.3);
            top: calc(98.6% - 0.40 * (74vh * 1360 / 2048 * 1.12 / 3.3));
          }
        }
      `}</style>

      {toastMsg && (
        <div id="toast" className="show" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handlePhotoUpload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <section
        id="stage"
        aria-label="Virtual try-on stage"
      >
        {/* Live AR Mirror Mode (real-time webcam + tracked garment overlay) */}
        {arMode && arLiveMirror && (
          <LiveArMirror
            cutoutSrc={cutoutSareeSrc}
            productTitle={effectiveTitle}
            size={bodyProfile?.size ?? arSize}
            heightProfile={bodyProfile?.heightProfile ?? arHeight}
            onChangeSize={updateBodySize}
            onChangeHeight={updateHeightProfile}
            onFallbackRoom={() => {
              setArLiveMirror(false);
              showToast('AR preview · your room');
            }}
            onToast={showToast}
          />
        )}

        {/* AR Room Background */}
        <div id="arRoom" className={arMode && !arLiveMirror ? 'on' : ''} aria-hidden={!(arMode && !arLiveMirror)}>
          <img src="/dress-ai/ar-room.webp" alt="AR preview room" />
          <span className="ar-bracket ar-tl" />
          <span className="ar-bracket ar-tr" />
          <span className="ar-bracket ar-bl" />
          <span className="ar-bracket ar-br" />
          {arMode && !arLiveMirror && <div key={arSweepKey} id="arScan" />}
          <div className="ar-badge flex items-center gap-2">
            <span className="ar-dot" />
            <span>AR preview · your room</span>
            <button
              type="button"
              onClick={() => {
                setArLiveMirror(true);
                showToast('Live AR Mirror · move in front of camera');
              }}
              className="ml-2 px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-semibold text-white cursor-pointer pointer-events-auto"
            >
              Live Mirror
            </button>
          </div>
        </div>

        {/* 3D / AR Mode Toggle */}
        <div
          id="modeToggle"
          className={arMode ? 'ar' : ''}
          role="tablist"
          aria-label="View mode"
        >
          <span id="modePill" />
          <button
            type="button"
            className={`mode-opt ${!arMode ? 'active' : ''}`}
            role="tab"
            aria-selected={!arMode}
            onClick={() => handleToggleMode(false)}
          >
            3D
          </button>
          <button
            type="button"
            className={`mode-opt ${arMode ? 'active' : ''}`}
            role="tab"
            aria-selected={arMode}
            onClick={() => handleToggleMode(true)}
          >
            AR
          </button>
        </div>

        {/* Left Floating Action Rail */}
        <div id="rail">
          <div className="rail-item">
            <button
              type="button"
              className="rail-btn"
              onClick={handleBack}
              aria-label="Back to saree"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="rail-tip">Back to saree</span>
          </div>

          <div className="rail-item">
            <button
              type="button"
              className={`rail-btn ${useUploadedFace ? 'active' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload your photo"
            >
              <Upload className="w-4 h-4" />
            </button>
            <span className="rail-tip">
              {uploadedPhoto ? 'Change uploaded face' : 'Upload your photo'}
            </span>
          </div>

          <div className="rail-item">
            <button
              type="button"
              className={`rail-btn ${cameraOpen ? 'active' : ''}`}
              onClick={() => setCameraOpen(true)}
              aria-label="Open camera"
            >
              <Camera className="w-4 h-4" />
            </button>
            <span className="rail-tip">Open camera</span>
          </div>
        </div>

        {/* Pedestal & Cutout Preview (hidden during Live AR Mirror) */}
        {!(arMode && arLiveMirror) && (
        <div id="figure">
          <div id="tt">
            <div className="tt-side" />
            <div className="tt-top" />
            <svg className="tt-ring" viewBox="0 0 300 90" preserveAspectRatio="none">
              <ellipse cx="150" cy="45" rx="146" ry="41" pathLength={300} />
            </svg>
          </div>

          <div id="shadow" />

          <div id="body">
            <div id="spin">
              <img
                src={mainPreviewSrc}
                alt={useUploadedFace ? `${effectiveTitle} with your face` : effectiveTitle}
                draggable={false}
                className="cutout-girl"
                style={{
                  opacity: isBusy && !activeCutoutSrc ? 0.35 : isBusy ? 0.72 : 1,
                  transformOrigin: '50% 100%',
                  transform:
                    useUploadedFace && bodyProfile
                      ? `scale(${bodyProfile.scaleX}, ${bodyProfile.scaleY})`
                      : undefined,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
                }}
              />

              {glintKey > 0 && <div key={glintKey} id="glint" />}
            </div>

            {isBusy && (
              <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-2 rounded-full bg-[#151515]/80 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md whitespace-nowrap">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-white" />
                <span>
                  {swappingFace
                    ? 'Applying your face onto saree…'
                    : `Removing background… ${processingPct}%`}
                </span>
              </div>
            )}
          </div>
        </div>
        )}

        {/* Right Floating Thumbnail Strip (Uploaded Face + Saree Views + Upload Button) */}
        <div id="strip" aria-label="Saree views and photo upload">
          {uploadedPhoto && (
            <button
              type="button"
              className={`strip-item ${useUploadedFace ? 'hl' : ''}`}
              title="Apply your uploaded face on this saree"
              onClick={() => {
                setUseUploadedFace((prev) => {
                  const next = !prev;
                  triggerGlint();
                  showToast(next ? 'Showing your face on this saree' : 'Showing original model');
                  return next;
                });
              }}
            >
              <img src={uploadedPhoto} alt="Your uploaded face" />
            </button>
          )}

          {sareeImages.slice(0, 4).map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              className={`strip-item ${activeIndex === idx ? 'hl' : ''}`}
              title={`${effectiveTitle} · View ${idx + 1}`}
              onClick={() => {
                setActiveIndex(idx);
                triggerGlint();
              }}
            >
              <img src={img} alt={`${effectiveTitle} view ${idx + 1}`} />
            </button>
          ))}

          <button
            type="button"
            className="strip-upload"
            onClick={() => setCameraOpen(true)}
            title="Open live camera"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera</span>
          </button>

          <button
            type="button"
            className="strip-upload"
            onClick={() => fileInputRef.current?.click()}
            title="Upload your face photo"
          >
            {uploadedPhoto ? (
              <Upload className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
            <span>{uploadedPhoto ? 'Change' : 'Upload'}</span>
          </button>
        </div>

        {/* Detected Tone, Size & Height Bar (only when in 3D studio mode, not AR) */}
        {!arMode && useUploadedFace && bodyProfile && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#fbfaf8]/92 backdrop-blur-md border border-black/10 px-4 py-2 text-[11px] text-[#151515] shadow-lg">
            <div className="flex items-center gap-1.5 pr-2 border-r border-black/10">
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: bodyProfile.skinHex }}
              />
              <span className="font-semibold">{bodyProfile.toneLabel}</span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[#666] mr-0.5">Size:</span>
              {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as BodySizeCode[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateBodySize(sz)}
                  className={`px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                    bodyProfile.size === sz
                      ? 'bg-[#151515] text-white'
                      : 'hover:bg-black/10 text-[#444]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 pl-2 border-l border-black/10">
              <span className="text-[#666] mr-0.5">Height:</span>
              {(['Petite', 'Average', 'Tall'] as HeightProfile[]).map((ht) => (
                <button
                  key={ht}
                  type="button"
                  onClick={() => updateHeightProfile(ht)}
                  className={`px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                    bodyProfile.heightProfile === ht
                      ? 'bg-[#151515] text-white'
                      : 'hover:bg-black/10 text-[#444]'
                  }`}
                >
                  {ht}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Camera Capture Modal */}
        {cameraOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Live Camera Try-On"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-md rounded-2xl bg-[#161312] text-white border border-white/15 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <Camera className="w-4 h-4 text-[#E5C158]" />
                  <span>Live Camera · Face, Tone &amp; Size</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCameraOpen(false)}
                  aria-label="Close camera"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative aspect-[3/4] bg-black overflow-hidden">
                {cameraError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-sm text-white/80 gap-3">
                    <p>{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCameraOpen(false);
                        fileInputRef.current?.click();
                      }}
                      className="px-4 py-2 rounded-full bg-[#E5C158] text-[#120B0D] text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Upload Photo Instead
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-full object-cover"
                      style={{
                        transform: facingMode === 'user' ? 'scaleX(-1)' : undefined,
                      }}
                    />
                    {/* Framing Guide */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <div className="w-[62%] h-[68%] rounded-[48%] border-2 border-dashed border-[#E5C158]/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
                    </div>
                    <p className="pointer-events-none absolute bottom-3 inset-x-4 text-center text-[11px] text-white/90 bg-black/50 backdrop-blur-xs rounded-full py-1 px-3">
                      Align your face &amp; shoulders inside the frame
                    </p>
                  </>
                )}
              </div>

              {!cameraError && (
                <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#1E1918]">
                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/20 text-xs font-medium hover:bg-white/10 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Flip</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCaptureFromCamera}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#E5C158] text-[#120B0D] text-xs font-bold uppercase tracking-wider hover:bg-[#F3D77E] cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capture &amp; Wear Saree</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default TryWithAi;
