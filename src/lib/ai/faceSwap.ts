'use client';

import type { FaceLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  blendSwappedFaceBack,
  injectHighFidelityFeatures,
  prepareNeuralSwapPayload,
  type Landmark3D,
} from './faceSwapCore';
import {
  analyzeBodyToneAndSize,
  blendUserHairTexture,
  extractSkinToneFromLandmarks,
  matchModelBodySkinTone,
  type BodyToneAndSizeProfile,
} from './bodyToneAndSize';

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

export async function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (landmarkerPromise) return landmarkerPromise;

  landmarkerPromise = (async () => {
    const { FaceLandmarker: FL, FilesetResolver } = await import('@mediapipe/tasks-vision');
    const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');

    try {
      return await FL.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        numFaces: 1,
        minFaceDetectionConfidence: 0.42,
        minFacePresenceConfidence: 0.42,
      });
    } catch {
      return await FL.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/face_landmarker.task',
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        numFaces: 1,
        minFaceDetectionConfidence: 0.42,
        minFacePresenceConfidence: 0.42,
      });
    }
  })().catch((err) => {
    landmarkerPromise = null;
    throw err;
  });

  return landmarkerPromise;
}

export async function loadCanvasFromSource(
  src: string | Blob,
  maxDim = 1280
): Promise<HTMLCanvasElement> {
  const url = src instanceof Blob ? URL.createObjectURL(src) : src;
  const shouldRevoke = src instanceof Blob;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (!url.startsWith('blob:') && !url.startsWith('data:')) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image for face swap'));
      el.src = url;
    });

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const scale = Math.max(w, h) > maxDim ? maxDim / Math.max(w, h) : 1;
    const cw = Math.max(1, Math.round(w * scale));
    const ch = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    ctx.drawImage(img, 0, 0, cw, ch);
    return canvas;
  } finally {
    if (shouldRevoke) URL.revokeObjectURL(url);
  }
}

function detectFaceOnRegion(
  landmarker: FaceLandmarker,
  backdrop: HTMLCanvasElement,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  minSize = 560
): Landmark3D[] | null {
  const scale = Math.min(4, Math.max(1, minSize / Math.min(rw, rh)));
  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = Math.max(1, Math.round(rw * scale));
  cropCanvas.height = Math.max(1, Math.round(rh * scale));
  const cCtx = cropCanvas.getContext('2d');
  if (!cCtx) return null;

  cCtx.fillStyle = '#efede9';
  cCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height);
  cCtx.drawImage(backdrop, rx, ry, rw, rh, 0, 0, cropCanvas.width, cropCanvas.height);

  const res = landmarker.detect(cropCanvas);
  const lm: NormalizedLandmark[] | undefined = res.faceLandmarks?.[0];
  if (!lm || lm.length < 468) return null;

  const pts = lm.map((pt) => ({
    x: rx + pt.x * rw,
    y: ry + pt.y * rh,
    z: pt.z * rw,
  }));

  // Guard against degenerate/hallucinated boxes (eye spacing must be positive and sensible)
  const eyeDist = Math.hypot(pts[263].x - pts[33].x, pts[263].y - pts[33].y);
  if (eyeDist < 8) return null;
  return pts;
}

/**
 * Detects landmarks on a canvas. For full-body saree cutouts where the head is small,
 * scans progressive upper-body and headshot crops upscaled to clear detection resolution.
 */
export function detectFacePoints(
  landmarker: FaceLandmarker,
  canvas: HTMLCanvasElement
): Landmark3D[] | null {
  const w = canvas.width;
  const h = canvas.height;

  // Draw onto neutral warm backdrop so transparent cutout edges don't confuse face detector
  const backdrop = document.createElement('canvas');
  backdrop.width = w;
  backdrop.height = h;
  const bCtx = backdrop.getContext('2d');
  if (!bCtx) return null;
  bCtx.fillStyle = '#efede9';
  bCtx.fillRect(0, 0, w, h);
  bCtx.drawImage(canvas, 0, 0);

  const fullPts = detectFaceOnRegion(landmarker, backdrop, 0, 0, w, h, Math.min(w, h));
  if (fullPts) {
    const fullEyeDist = Math.hypot(fullPts[263].x - fullPts[33].x, fullPts[263].y - fullPts[33].y);
    if (fullEyeDist >= 65) return fullPts;

    // Refine landmarks on small faces (e.g. full-body saree shots) using a tight upscaled head crop
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (const p of fullPts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    const fw = Math.max(24, maxX - minX);
    const fh = Math.max(24, maxY - minY);
    const rx = Math.max(0, Math.floor(minX - fw * 0.6));
    const ry = Math.max(0, Math.floor(minY - fh * 0.65));
    const rw = Math.min(w - rx, Math.ceil(fw * 2.2));
    const rh = Math.min(h - ry, Math.ceil(fh * 2.3));
    const refined = rw > 20 && rh > 20 ? detectFaceOnRegion(landmarker, backdrop, rx, ry, rw, rh, 560) : null;
    return refined ?? fullPts;
  }

  // Tall full-body studio shots: scan centered headshot box first, then wider torso crops
  const regions: Array<[number, number, number, number]> = [
    [Math.round(w * 0.2), 0, Math.round(w * 0.6), Math.max(64, Math.round(h * 0.3))],
    [Math.round(w * 0.1), 0, Math.round(w * 0.8), Math.max(64, Math.round(h * 0.45))],
    [0, 0, w, Math.max(64, Math.round(h * 0.45))],
    [0, Math.round(h * 0.12), w, Math.max(64, Math.round(h * 0.55))],
    [0, 0, w, Math.max(64, Math.round(h * 0.7))],
  ];

  for (const [rx, ry, rw, rh] of regions) {
    const pts = detectFaceOnRegion(landmarker, backdrop, rx, ry, rw, rh, 560);
    if (pts) return pts;
  }

  return null;
}

export interface FaceAndBodySwapResult {
  url: string;
  profile: BodyToneAndSizeProfile;
}

/**
 * Replaces the face on `targetModelSrc` with the user's face (preserving facial identity,
 * proportions, and eye shape), transfers hair texture, matches exposed body skin tone,
 * and returns the estimated body size & height proportions.
 */
export async function swapFaceAndMatchBody(
  uploadedGirlSrc: string | Blob,
  targetModelSrc: string
): Promise<FaceAndBodySwapResult> {
  const landmarker = await getFaceLandmarker();
  const [srcCanvas, dstCanvas] = await Promise.all([
    loadCanvasFromSource(uploadedGirlSrc, 1024),
    loadCanvasFromSource(targetModelSrc, 1440),
  ]);

  const srcPoints = detectFacePoints(landmarker, srcCanvas);
  if (!srcPoints) {
    throw new Error('NO_FACE_UPLOADED');
  }

  const dstPoints = detectFacePoints(landmarker, dstCanvas);
  if (!dstPoints) {
    throw new Error('NO_FACE_MODEL');
  }

  const sCtx = srcCanvas.getContext('2d');
  const dCtx = dstCanvas.getContext('2d');
  if (!sCtx || !dCtx) throw new Error('Canvas 2D unavailable');

  const srcImg = sCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);
  const dstImg = dCtx.getImageData(0, 0, dstCanvas.width, dstCanvas.height);

  const profile = analyzeBodyToneAndSize(
    srcImg.data,
    srcCanvas.width,
    srcCanvas.height,
    srcPoints
  );

  // Extract model's original skin tone BEFORE any swap so neck/arms recoloring is 100% accurate
  const originalModelSkinRgb = extractSkinToneFromLandmarks(
    dstImg.data,
    dstCanvas.width,
    dstCanvas.height,
    dstPoints
  );

  const { payload, dstMatrix, srcCrop256Rgb } = prepareNeuralSwapPayload(
    srcImg.data,
    srcCanvas.width,
    srcCanvas.height,
    srcPoints,
    dstImg.data,
    dstCanvas.width,
    dstCanvas.height,
    dstPoints
  );

  const res = await fetch('/api/face-swap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: new Uint8Array(payload),
  });

  if (!res.ok) {
    throw new Error(`Neural face swap request failed (${res.status})`);
  }

  const swappedRgba256 = new Uint8Array(await res.arrayBuffer());
  if (swappedRgba256.byteLength !== 256 * 256 * 4) {
    throw new Error('Invalid face swap response buffer');
  }

  // Inject 100% exact eye shape, eyelids, pupils, iris, and lip/mustache texture from source photo
  const enhancedFace256 = injectHighFidelityFeatures(swappedRgba256, srcCrop256Rgb);

  // Match exposed neck, shoulders, arms & hands to user's skin tone ON THE MODEL IMAGE
  // BEFORE blending the face, so jawline feathering has zero boundary/dark line
  matchModelBodySkinTone(
    dstImg.data,
    dstCanvas.width,
    dstCanvas.height,
    dstPoints,
    profile.skinRgb,
    originalModelSkinRgb
  );

  const blendedPixels = blendSwappedFaceBack(
    dstImg.data,
    dstCanvas.width,
    dstCanvas.height,
    dstMatrix,
    enhancedFace256
  );

  // Blend hair texture & crown tone from user's portrait
  blendUserHairTexture(
    srcImg.data,
    srcCanvas.width,
    srcCanvas.height,
    srcPoints,
    blendedPixels,
    dstCanvas.width,
    dstCanvas.height,
    dstPoints
  );

  dCtx.putImageData(
    new ImageData(new Uint8ClampedArray(blendedPixels), dstCanvas.width, dstCanvas.height),
    0,
    0
  );

  const outBlob = await new Promise<Blob | null>((resolve) =>
    dstCanvas.toBlob(resolve, 'image/png', 0.95)
  );
  if (!outBlob) throw new Error('Failed to encode swapped image');

  return {
    url: URL.createObjectURL(outBlob),
    profile,
  };
}

export async function swapFaceOntoSareeModel(
  uploadedGirlSrc: string | Blob,
  targetModelSrc: string
): Promise<string> {
  const { url } = await swapFaceAndMatchBody(uploadedGirlSrc, targetModelSrc);
  return url;
}
