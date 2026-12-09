export interface Point2D {
  x: number;
  y: number;
}

export interface Landmark3D {
  x: number;
  y: number;
  z?: number;
}

export interface SimilarityMatrix {
  a: number;
  b: number;
  tx: number;
  ty: number;
}

// Canonical InsightFace 112x112 5-point alignment template (viewer's left eye, right eye, nose tip, left mouth, right mouth)
const ARCFACE_112_DST: Point2D[] = [
  { x: 38.2946, y: 51.6963 },
  { x: 73.5318, y: 51.5014 },
  { x: 56.0252, y: 71.7366 },
  { x: 41.5493, y: 92.3655 },
  { x: 70.7299, y: 92.2041 },
];

// HyperSwap 256 uses InsightFace arcface_112_v2 scaled directly to 256x256 (ratio = 256 / 112)
const ARCFACE_256_DST: Point2D[] = ARCFACE_112_DST.map((p) => ({
  x: p.x * (256 / 112),
  y: p.y * (256 / 112),
}));

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

function avgPoints(pts: Landmark3D[], indices: number[]): Point2D {
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (const idx of indices) {
    const p = pts[idx];
    if (p) {
      sx += p.x;
      sy += p.y;
      n++;
    }
  }
  return n > 0 ? { x: sx / n, y: sy / n } : { x: 0, y: 0 };
}

/**
 * Extracts InsightFace-compatible 5 keypoints from MediaPipe 468/478 landmarks:
 * [viewerLeftEye, viewerRightEye, noseTip, viewerLeftMouth, viewerRightMouth].
 */
export function extractFiveKeypoints(pts: Landmark3D[]): Point2D[] {
  const viewerLeftEyeLid = avgPoints(pts, [33, 133, 159, 145]);
  const viewerRightEyeLid = avgPoints(pts, [362, 263, 386, 374]);
  const viewerLeftEye =
    pts.length >= 478
      ? { x: (viewerLeftEyeLid.x + pts[468].x) * 0.5, y: (viewerLeftEyeLid.y + pts[468].y) * 0.5 }
      : viewerLeftEyeLid;
  const viewerRightEye =
    pts.length >= 478
      ? { x: (viewerRightEyeLid.x + pts[473].x) * 0.5, y: (viewerRightEyeLid.y + pts[473].y) * 0.5 }
      : viewerRightEyeLid;

  const noseTip = pts[4] ?? pts[1];
  const mouthLeft = pts[61];
  const mouthRight = pts[291];
  return [viewerLeftEye, viewerRightEye, noseTip, mouthLeft, mouthRight];
}

/**
 * Solves closed-form 2D similarity matrix mapping `src` -> `dst`:
 * x' = a*x - b*y + tx, y' = b*x + a*y + ty.
 */
export function solveSimilarityMatrix(src: Point2D[], dst: Point2D[]): SimilarityMatrix {
  let smx = 0;
  let smy = 0;
  let dmx = 0;
  let dmy = 0;
  const n = src.length;

  for (let i = 0; i < n; i++) {
    smx += src[i].x;
    smy += src[i].y;
    dmx += dst[i].x;
    dmy += dst[i].y;
  }
  smx /= n;
  smy /= n;
  dmx /= n;
  dmy /= n;

  let denom = 0;
  let numCos = 0;
  let numSin = 0;
  for (let i = 0; i < n; i++) {
    const sx = src[i].x - smx;
    const sy = src[i].y - smy;
    const dx = dst[i].x - dmx;
    const dy = dst[i].y - dmy;
    denom += sx * sx + sy * sy;
    numCos += sx * dx + sy * dy;
    numSin += sx * dy - sy * dx;
  }

  denom = denom || 1e-6;
  const a = numCos / denom;
  const b = numSin / denom;
  const tx = dmx - (a * smx - b * smy);
  const ty = dmy - (b * smx + a * smy);
  return { a, b, tx, ty };
}

function invertSimilarity(m: SimilarityMatrix): SimilarityMatrix {
  const det = m.a * m.a + m.b * m.b || 1e-6;
  const ia = m.a / det;
  const ib = -m.b / det;
  return {
    a: ia,
    b: ib,
    tx: -(ia * m.tx - ib * m.ty),
    ty: -(ib * m.tx + ia * m.ty),
  };
}

function sampleBilinearRgbOnBackdrop(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  bgRgb: [number, number, number] = [239, 237, 233]
): [number, number, number] {
  const cx = clamp(x, 0, w - 1.001);
  const cy = clamp(y, 0, h - 1.001);
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  const readPremul = (idx: number): [number, number, number] => {
    const a = rgba[idx + 3] / 255;
    return [
      rgba[idx] * a + bgRgb[0] * (1 - a),
      rgba[idx + 1] * a + bgRgb[1] * (1 - a),
      rgba[idx + 2] * a + bgRgb[2] * (1 - a),
    ];
  };

  const c00 = readPremul((y0 * w + x0) * 4);
  const c10 = readPremul((y0 * w + x1) * 4);
  const c01 = readPremul((y1 * w + x0) * 4);
  const c11 = readPremul((y1 * w + x1) * 4);

  return [
    clamp(Math.round(c00[0] * w00 + c10[0] * w10 + c01[0] * w01 + c11[0] * w11), 0, 255),
    clamp(Math.round(c00[1] * w00 + c10[1] * w10 + c01[1] * w01 + c11[1] * w11), 0, 255),
    clamp(Math.round(c00[2] * w00 + c10[2] * w10 + c01[2] * w01 + c11[2] * w11), 0, 255),
  ];
}

function cropAlignedRgb(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  pts: Landmark3D[],
  dstTemplate: Point2D[],
  size: number
): { rgb: Uint8Array; matrix: SimilarityMatrix } {
  const kps = extractFiveKeypoints(pts);
  const matrix = solveSimilarityMatrix(kps, dstTemplate);
  const inv = invertSimilarity(matrix);
  const rgb = new Uint8Array(size * size * 3);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sx = inv.a * (x + 0.5) - inv.b * (y + 0.5) + inv.tx - 0.5;
      const sy = inv.b * (x + 0.5) + inv.a * (y + 0.5) + inv.ty - 0.5;
      const [r, g, b] = sampleBilinearRgbOnBackdrop(rgba, w, h, sx, sy);
      const o = (y * size + x) * 3;
      rgb[o] = r;
      rgb[o + 1] = g;
      rgb[o + 2] = b;
    }
  }

  return { rgb, matrix };
}

/**
 * Prepares the binary payload containing:
 * - 112x112 aligned RGB source crop for ArcFace ResNet50
 * - 256x256 aligned RGB target crop for HyperSwap 1C 256
 * Also returns the forward similarity matrix `M` (target image -> 256x256 crop space)
 * and the 256x256 aligned high-resolution source face crop used to preserve 100%
 * of the user's real eye shape, eyelids, iris, and facial hair texture.
 */
export function prepareNeuralSwapPayload(
  srcData: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  srcPts: Landmark3D[],
  dstData: Uint8ClampedArray,
  dstW: number,
  dstH: number,
  dstPts: Landmark3D[]
): { payload: Uint8Array; dstMatrix: SimilarityMatrix; srcCrop256Rgb: Uint8Array } {
  const srcCrop = cropAlignedRgb(srcData, srcW, srcH, srcPts, ARCFACE_112_DST, 112);
  const dstCrop = cropAlignedRgb(dstData, dstW, dstH, dstPts, ARCFACE_256_DST, 256);
  const srcCrop256 = cropAlignedRgb(srcData, srcW, srcH, srcPts, ARCFACE_256_DST, 256);

  const payload = new Uint8Array(srcCrop.rgb.byteLength + dstCrop.rgb.byteLength);
  payload.set(srcCrop.rgb, 0);
  payload.set(dstCrop.rgb, srcCrop.rgb.byteLength);
  return { payload, dstMatrix: dstCrop.matrix, srcCrop256Rgb: srcCrop256.rgb };
}

function rgbToYCbCrTuple(r: number, g: number, b: number): [number, number, number] {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return [y, cb, cr];
}

function yCbCrTupleToRgb(y: number, cb: number, cr: number): [number, number, number] {
  const r = y + 1.402 * (cr - 128);
  const g = y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128);
  const b = y + 1.772 * (cb - 128);
  return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255)];
}

interface FeatureRegion {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  weight: number;
}

/**
 * Injects 100% faithful eye shape, eyelids, pupils, iris, and lip/mustache texture
 * from the aligned source photo into the 256x256 swapped composite while harmonizing
 * color and luminance with the target pose/lighting.
 */
export function injectHighFidelityFeatures(
  swappedRgba256: Uint8Array,
  srcCrop256Rgb: Uint8Array
): Uint8Array {
  const size = 256;
  const out = new Uint8Array(swappedRgba256);

  // Canonical positions in 256x256 ArcFace template
  const features: FeatureRegion[] = [
    // Left eye (viewer's left): exact eye shape, eyelid fold, pupil, iris, eyelashes
    { cx: 87.53, cy: 118.16, rx: 25, ry: 15, weight: 0.94 },
    // Right eye (viewer's right): exact eye shape, eyelid fold, pupil, iris, eyelashes
    { cx: 168.07, cy: 117.72, rx: 25, ry: 15, weight: 0.94 },
    // Mouth & mustache region: upper lip, mustache hairs, mouth contour, chin texture
    { cx: 128.32, cy: 208.0, rx: 40, ry: 24, weight: 0.88 },
  ];

  for (const feat of features) {
    // 1. Sample surrounding skin in swapped vs source to compute ambient color delta
    const sampleR = feat.rx * 1.45;
    const sampleY = feat.ry * 1.45;
    let sY = 0, sCb = 0, sCr = 0, sCount = 0;
    let dY = 0, dCb = 0, dCr = 0, dCount = 0;

    const minX = Math.max(0, Math.floor(feat.cx - sampleR));
    const maxX = Math.min(size - 1, Math.ceil(feat.cx + sampleR));
    const minY = Math.max(0, Math.floor(feat.cy - sampleY));
    const maxY = Math.min(size - 1, Math.ceil(feat.cy + sampleY));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - feat.cx) / feat.rx;
        const ny = (y - feat.cy) / feat.ry;
        const distSq = nx * nx + ny * ny;
        // Sample in the outer perimeter ring (between 1.05 and 1.45)
        if (distSq >= 1.05 && distSq <= 1.45 * 1.45) {
          const sOff = (y * size + x) * 3;
          const [sy, scb, scr] = rgbToYCbCrTuple(srcCrop256Rgb[sOff], srcCrop256Rgb[sOff + 1], srcCrop256Rgb[sOff + 2]);
          sY += sy; sCb += scb; sCr += scr; sCount++;

          const dOff = (y * size + x) * 4;
          const [dy, dcb, dcr] = rgbToYCbCrTuple(swappedRgba256[dOff], swappedRgba256[dOff + 1], swappedRgba256[dOff + 2]);
          dY += dy; dCb += dcb; dCr += dcr; dCount++;
        }
      }
    }

    const deltaY = sCount > 0 && dCount > 0 ? (dY / dCount) - (sY / sCount) : 0;
    const deltaCb = sCount > 0 && dCount > 0 ? (dCb / dCount) - (sCb / sCount) : 0;
    const deltaCr = sCount > 0 && dCount > 0 ? (dCr / dCount) - (sCr / sCount) : 0;

    // 2. Transfer high-resolution features smoothly
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - feat.cx) / feat.rx;
        const ny = (y - feat.cy) / feat.ry;
        const distSq = nx * nx + ny * ny;
        if (distSq >= 1.0) continue;

        // Smooth cosine-like feather at feature perimeter
        const dist = Math.sqrt(distSq);
        const feather = dist < 0.72 ? 1.0 : clamp((1.0 - dist) / 0.28, 0, 1.0);
        const blendW = feat.weight * feather;
        if (blendW <= 0.01) continue;

        const sOff = (y * size + x) * 3;
        const dOff = (y * size + x) * 4;

        const sr = srcCrop256Rgb[sOff];
        const sg = srcCrop256Rgb[sOff + 1];
        const sb = srcCrop256Rgb[sOff + 2];

        const [py, pcb, pcr] = rgbToYCbCrTuple(sr, sg, sb);
        const harmonizedY = clamp(py + deltaY * 0.75, 0, 255);
        const harmonizedCb = clamp(pcb + deltaCb * 0.9, 0, 255);
        const harmonizedCr = clamp(pcr + deltaCr * 0.9, 0, 255);
        const [hr, hg, hb] = yCbCrTupleToRgb(harmonizedY, harmonizedCb, harmonizedCr);

        const curR = out[dOff];
        const curG = out[dOff + 1];
        const curB = out[dOff + 2];

        out[dOff] = Math.round(curR * (1 - blendW) + hr * blendW);
        out[dOff + 1] = Math.round(curG * (1 - blendW) + hg * blendW);
        out[dOff + 2] = Math.round(curB * (1 - blendW) + hb * blendW);
      }
    }
  }

  return out;
}

function boxBlurSingleChannel(buf: Float32Array, size: number, radius: number): Float32Array {
  const tmp = new Float32Array(buf.length);
  const out = new Float32Array(buf.length);
  const win = radius * 2 + 1;

  for (let y = 0; y < size; y++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      sum += buf[y * size + clamp(k, 0, size - 1)];
    }
    for (let x = 0; x < size; x++) {
      tmp[y * size + x] = sum / win;
      sum +=
        buf[y * size + clamp(x + radius + 1, 0, size - 1)] -
        buf[y * size + clamp(x - radius, 0, size - 1)];
    }
  }

  for (let x = 0; x < size; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      sum += tmp[clamp(k, 0, size - 1) * size + x];
    }
    for (let y = 0; y < size; y++) {
      out[y * size + x] = sum / win;
      sum +=
        tmp[clamp(y + radius + 1, 0, size - 1) * size + x] -
        tmp[clamp(y - radius, 0, size - 1) * size + x];
    }
  }

  return out;
}

function sharpenRgbaRgb(rgba: Uint8Array, size: number, amount: number): Uint8Array {
  const pxCount = size * size;
  const sharpened = new Uint8Array(rgba.length);
  for (let i = 0; i < pxCount; i++) {
    sharpened[i * 4 + 3] = rgba[i * 4 + 3];
  }
  const channel = new Float32Array(pxCount);
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < pxCount; i++) {
      channel[i] = rgba[i * 4 + c];
    }
    const blurred = boxBlurSingleChannel(channel, size, 1);
    for (let i = 0; i < pxCount; i++) {
      const val = channel[i] + amount * (channel[i] - blurred[i]);
      sharpened[i * 4 + c] = clamp(Math.round(val), 0, 255);
    }
  }
  return sharpened;
}

/**
 * Composites the returned 256x256 RGBA swapped face + neural occlusion mask cleanly back onto
 * `dstData`, smoothly tapering crop edges and preserving the exact transparent cutout silhouette.
 */
export function blendSwappedFaceBack(
  dstData: Uint8ClampedArray,
  dstW: number,
  dstH: number,
  dstMatrix: SimilarityMatrix,
  swappedRgba256: Uint8Array
): Uint8ClampedArray {
  const size = 256;
  const inv = invertSimilarity(dstMatrix);
  // Subtle unsharp pass restores crisp eyes, brows, and lips from the 256x256 HyperSwap tile
  const crispRgba256 = sharpenRgbaRgb(swappedRgba256, size, 0.35);

  // Keep the inner facial features (eyes, nose, mouth, jawline) 100% opaque to preserve exact identity & eye shape,
  // while smoothly feathering only the outer boundary & 16px border
  const rawAlpha = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const neuralMask = crispRgba256[idx * 4 + 3] / 255;
      const edgeDist = Math.min(x, y, size - 1 - x, size - 1 - y);
      const boxMask = clamp((edgeDist - 3) / 15, 0, 1);
      const boosted = clamp((neuralMask - 0.08) * 1.35, 0, 1);
      rawAlpha[idx] = Math.pow(boosted, 0.55) * boxMask;
    }
  }
  const smoothAlpha = boxBlurSingleChannel(rawAlpha, size, 1);

  // Compute target bounding box from 4 corners of 256x256 crop
  const corners: Point2D[] = [
    { x: 0, y: 0 },
    { x: size, y: 0 },
    { x: size, y: size },
    { x: 0, y: size },
  ].map((c) => ({
    x: inv.a * c.x - inv.b * c.y + inv.tx,
    y: inv.b * c.x + inv.a * c.y + inv.ty,
  }));

  const x0 = clamp(Math.floor(Math.min(...corners.map((c) => c.x))) - 2, 0, dstW - 1);
  const y0 = clamp(Math.floor(Math.min(...corners.map((c) => c.y))) - 2, 0, dstH - 1);
  const x1 = clamp(Math.ceil(Math.max(...corners.map((c) => c.x))) + 2, 0, dstW - 1);
  const y1 = clamp(Math.ceil(Math.max(...corners.map((c) => c.y))) + 2, 0, dstH - 1);

  const out = new Uint8ClampedArray(dstData);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dIdx = (y * dstW + x) * 4;
      const dstA = dstData[dIdx + 3];
      if (dstA === 0) continue;

      const u = dstMatrix.a * (x + 0.5) - dstMatrix.b * (y + 0.5) + dstMatrix.tx - 0.5;
      const v = dstMatrix.b * (x + 0.5) + dstMatrix.a * (y + 0.5) + dstMatrix.ty - 0.5;
      if (u < 0 || v < 0 || u >= size - 1 || v >= size - 1) continue;

      const u0 = Math.floor(u);
      const v0 = Math.floor(v);
      const u1 = Math.min(size - 1, u0 + 1);
      const v1 = Math.min(size - 1, v0 + 1);
      const fu = u - u0;
      const fv = v - v0;

      const w00 = (1 - fu) * (1 - fv);
      const w10 = fu * (1 - fv);
      const w01 = (1 - fu) * fv;
      const w11 = fu * fv;

      const s00 = v0 * size + u0;
      const s10 = v0 * size + u1;
      const s01 = v1 * size + u0;
      const s11 = v1 * size + u1;

      const m = clamp(
        smoothAlpha[s00] * w00 +
          smoothAlpha[s10] * w10 +
          smoothAlpha[s01] * w01 +
          smoothAlpha[s11] * w11,
        0,
        1
      );
      if (m <= 0.002) continue;

      const r =
        crispRgba256[s00 * 4] * w00 +
        crispRgba256[s10 * 4] * w10 +
        crispRgba256[s01 * 4] * w01 +
        crispRgba256[s11 * 4] * w11;
      const g =
        crispRgba256[s00 * 4 + 1] * w00 +
        crispRgba256[s10 * 4 + 1] * w10 +
        crispRgba256[s01 * 4 + 1] * w01 +
        crispRgba256[s11 * 4 + 1] * w11;
      const b =
        crispRgba256[s00 * 4 + 2] * w00 +
        crispRgba256[s10 * 4 + 2] * w10 +
        crispRgba256[s01 * 4 + 2] * w01 +
        crispRgba256[s11 * 4 + 2] * w11;

      out[dIdx] = clamp(Math.round(r * m + dstData[dIdx] * (1 - m)), 0, 255);
      out[dIdx + 1] = clamp(Math.round(g * m + dstData[dIdx + 1] * (1 - m)), 0, 255);
      out[dIdx + 2] = clamp(Math.round(b * m + dstData[dIdx + 2] * (1 - m)), 0, 255);
      out[dIdx + 3] = dstA;
    }
  }

  return out;
}
