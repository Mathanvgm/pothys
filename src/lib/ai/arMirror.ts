'use client';

import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  detectFacePoints,
  getFaceLandmarker,
  loadCanvasFromSource,
} from './faceSwap';

export interface GarmentCutoutAR {
  garmentUrl: string;
  anchorXNorm: number;
  anchorYNorm: number;
  shoulderWidthNorm: number;
  width: number;
  height: number;
}

let videoLandmarkerPromise: Promise<FaceLandmarker> | null = null;

/**
 * Returns a cached MediaPipe FaceLandmarker configured for real-time VIDEO tracking.
 */
export async function getVideoFaceLandmarker(): Promise<FaceLandmarker> {
  if (videoLandmarkerPromise) return videoLandmarkerPromise;

  videoLandmarkerPromise = (async () => {
    const { FaceLandmarker: FL, FilesetResolver } = await import('@mediapipe/tasks-vision');
    const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');

    try {
      return await FL.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
    } catch {
      return await FL.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/face_landmarker.task',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
    }
  })().catch((err) => {
    videoLandmarkerPromise = null;
    throw err;
  });

  return videoLandmarkerPromise;
}

/**
 * Converts a transparent saree-model cutout into a headless AR garment overlay
 * by smoothly masking out the model's head/hair above the collarbone while
 * keeping the blouse, saree pallu on the shoulder, pleats, and full drape intact.
 */
export async function prepareGarmentCutoutForAR(
  cutoutSrc: string
): Promise<GarmentCutoutAR> {
  const [landmarker, canvas] = await Promise.all([
    getFaceLandmarker(),
    loadCanvasFromSource(cutoutSrc, 1280),
  ]);

  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const pts = detectFacePoints(landmarker, canvas);
  if (!pts) {
    // Graceful fallback for angles without a visible face
    return {
      garmentUrl: cutoutSrc,
      anchorXNorm: 0.5,
      anchorYNorm: 0.16,
      shoulderWidthNorm: 0.44,
      width: w,
      height: h,
    };
  }

  const chin = pts[152];
  const leftCheek = pts[234];
  const rightCheek = pts[454];
  const forehead = pts[10];

  const faceW = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
  const faceH = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

  // Anchor right at the base of the chin / top of the collarbone
  const anchorX = chin.x;
  const anchorY = chin.y + faceH * 0.12;
  const shoulderWidth = faceW * 2.75;

  // Mask out the model's head/hair with a smooth U-shaped neckline feather
  const imgData = ctx.getImageData(0, 0, w, h);
  const px = imgData.data;

  const neckCutY = chin.y + faceH * 0.08;
  const headRegionBottom = chin.y + faceH * 0.36;
  const uRadiusX = faceW * 0.92;
  const featherPx = Math.max(8, faceH * 0.16);

  for (let y = 0; y < h; y++) {
    if (y > headRegionBottom) break;

    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4;
      const origA = px[off + 3];
      if (origA === 0) continue;

      const dx = Math.abs(x - anchorX) / Math.max(1, uRadiusX);
      // Only mask inside the head/neck corridor (keeping shoulders, blouse sleeves & pallu intact)
      if (dx > 1.2) {
        continue;
      }

      const uDip = Math.max(0, 1 - dx * dx);
      const localCutY = neckCutY + uDip * faceH * 0.22;
      const sideFeather = Math.min(1, Math.max(0, (1.2 - dx) / 0.2));

      if (y <= localCutY - featherPx) {
        px[off + 3] = Math.round(origA * (1 - sideFeather));
      } else if (y < localCutY) {
        const t = (y - (localCutY - featherPx)) / featherPx;
        const smooth = t * t * (3 - 2 * t);
        const factor = (1 - sideFeather) + sideFeather * smooth;
        px[off + 3] = Math.round(origA * factor);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png', 0.95)
  );
  if (!blob) throw new Error('Failed to encode AR garment overlay');

  return {
    garmentUrl: URL.createObjectURL(blob),
    anchorXNorm: anchorX / w,
    anchorYNorm: anchorY / h,
    shoulderWidthNorm: shoulderWidth / w,
    width: w,
    height: h,
  };
}
