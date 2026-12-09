'use client';

import type { Landmark3D } from './faceSwapCore';

export type BodySizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type HeightProfile = 'Petite' | 'Average' | 'Tall';

export interface BodyToneAndSizeProfile {
  skinRgb: [number, number, number];
  skinHex: string;
  toneLabel: string;
  size: BodySizeCode;
  heightProfile: HeightProfile;
  scaleX: number;
  scaleY: number;
}

const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToYCbCr(r: number, g: number, b: number): [number, number, number] {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return [y, cb, cr];
}

function yCbCrToRgb(y: number, cb: number, cr: number): [number, number, number] {
  const r = y + 1.402 * (cr - 128);
  const g = y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128);
  const b = y + 1.772 * (cb - 128);
  return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255)];
}

/**
 * Samples median skin RGB from cheek, forehead, and jawline landmarks
 * (avoiding eyes, lips, hair, and extreme shadows/highlights).
 */
export function extractSkinToneFromLandmarks(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  pts: Landmark3D[]
): [number, number, number] {
  // Left cheek, right cheek, forehead center, chin/jaw
  const sampleIndices = [
    50, 101, 118, 119, 123, 205, // left cheek
    280, 330, 347, 348, 352, 425, // right cheek
    10, 151, 9, 107, 336, // forehead
    199, 175, 171, 396, // chin/jaw
  ];

  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];

  for (const idx of sampleIndices) {
    const p = pts[idx];
    if (!p) continue;
    const cx = Math.round(p.x);
    const cy = Math.round(p.y);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const off = (py * w + px) * 4;
        if (rgba[off + 3] < 200) continue;
        const r = rgba[off];
        const g = rgba[off + 1];
        const b = rgba[off + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        // Skip clipped highlights and deep shadows
        if (luma < 38 || luma > 242) continue;
        rs.push(r);
        gs.push(g);
        bs.push(b);
      }
    }
  }

  if (rs.length === 0) return [198, 154, 126];

  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);
  return [rs[mid], gs[mid], bs[mid]];
}

export function classifySkinToneLabel(rgb: [number, number, number]): string {
  const luma = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
  if (luma >= 205) return 'Fair Ivory';
  if (luma >= 175) return 'Light Warm';
  if (luma >= 145) return 'Wheatish Gold';
  if (luma >= 115) return 'Medium Dusk';
  if (luma >= 85) return 'Rich Bronze';
  return 'Deep Espresso';
}

/**
 * Estimates body size & height proportions from face landmarks + torso pixel silhouette.
 */
export function estimateBodySizeAndHeight(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  pts: Landmark3D[]
): { size: BodySizeCode; heightProfile: HeightProfile; scaleX: number; scaleY: number } {
  const leftCheek = pts[234];
  const rightCheek = pts[454];
  const forehead = pts[10];
  const chin = pts[152];

  const faceW = leftCheek && rightCheek
    ? Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y)
    : w * 0.2;
  const faceH = forehead && chin
    ? Math.hypot(chin.x - forehead.x, chin.y - forehead.y)
    : h * 0.22;

  const faceAspect = faceW / Math.max(1, faceH);

  // Measure foreground torso width below the chin if visible in the frame
  let torsoRatio = 2.35;
  if (chin && faceW > 12) {
    const scanY = Math.min(h - 1, Math.round(chin.y + faceH * 0.65));
    if (scanY < h - 4) {
      let minX = w;
      let maxX = 0;
      let solidCount = 0;
      for (let x = 0; x < w; x++) {
        const off = (scanY * w + x) * 4;
        if (rgba[off + 3] > 120) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          solidCount++;
        }
      }
      if (solidCount > faceW * 1.2 && maxX > minX) {
        const span = maxX - minX;
        // Only use if not a full-bleed unmasked background spanning the entire image
        if (span < w * 0.94) {
          torsoRatio = span / faceW;
        }
      }
    }
  }

  // Combine torso-to-face ratio and facial width-to-height proportion
  const composite = torsoRatio * 0.65 + faceAspect * 1.85 * 0.35;

  let size: BodySizeCode = 'M';
  let scaleX = 1.0;
  if (composite < 2.05) {
    size = 'XS';
    scaleX = 0.92;
  } else if (composite < 2.25) {
    size = 'S';
    scaleX = 0.96;
  } else if (composite < 2.52) {
    size = 'M';
    scaleX = 1.0;
  } else if (composite < 2.78) {
    size = 'L';
    scaleX = 1.05;
  } else if (composite < 3.08) {
    size = 'XL';
    scaleX = 1.1;
  } else {
    size = 'XXL';
    scaleX = 1.15;
  }

  // Height proportion from head-to-frame / facial elongation
  const headRatio = faceH / Math.max(1, h);
  let heightProfile: HeightProfile = 'Average';
  let scaleY = 1.0;
  if (faceAspect > 0.86 || headRatio > 0.34) {
    heightProfile = 'Petite';
    scaleY = 0.94;
  } else if (faceAspect < 0.74 || (headRatio > 0.06 && headRatio < 0.14)) {
    heightProfile = 'Tall';
    scaleY = 1.06;
  }

  return { size, heightProfile, scaleX, scaleY };
}

export function analyzeBodyToneAndSize(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  pts: Landmark3D[]
): BodyToneAndSizeProfile {
  const skinRgb = extractSkinToneFromLandmarks(rgba, w, h, pts);
  const toneLabel = classifySkinToneLabel(skinRgb);
  const { size, heightProfile, scaleX, scaleY } = estimateBodySizeAndHeight(rgba, w, h, pts);

  return {
    skinRgb,
    skinHex: rgbToHex(skinRgb[0], skinRgb[1], skinRgb[2]),
    toneLabel,
    size,
    heightProfile,
    scaleX,
    scaleY,
  };
}

/**
 * Adapts exposed skin regions on the dressed model (neck, shoulders, arms, hands)
 * to match the user's detected skin tone while preserving fabric colors, zari,
 * jewelry, and natural shading.
 */
export function matchModelBodySkinTone(
  dstRgba: Uint8ClampedArray,
  w: number,
  h: number,
  dstPts: Landmark3D[],
  userSkinRgb: [number, number, number],
  explicitModelSkinRgb?: [number, number, number]
): void {
  const modelSkinRgb = explicitModelSkinRgb ?? extractSkinToneFromLandmarks(dstRgba, w, h, dstPts);
  const [mY, mCb, mCr] = rgbToYCbCr(modelSkinRgb[0], modelSkinRgb[1], modelSkinRgb[2]);
  const [uY, uCb, uCr] = rgbToYCbCr(userSkinRgb[0], userSkinRgb[1], userSkinRgb[2]);

  const dY = uY - mY;
  const dCb = uCb - mCb;
  const dCr = uCr - mCr;

  // Skip if tones are already very close
  if (Math.hypot(dY, dCb, dCr) < 3.5) return;

  // Determine face oval so we smoothly blend neck, chest, arms, and hands
  const forehead = dstPts[10];
  const chin = dstPts[152];
  const leftCheek = dstPts[234];
  const rightCheek = dstPts[454];
  const faceCx = leftCheek && rightCheek ? (leftCheek.x + rightCheek.x) * 0.5 : w * 0.5;
  const faceCy = forehead && chin ? (forehead.y + chin.y) * 0.5 : h * 0.2;
  const faceRx = leftCheek && rightCheek ? Math.abs(rightCheek.x - leftCheek.x) * 0.58 : w * 0.1;
  const faceRy = forehead && chin ? Math.abs(chin.y - forehead.y) * 0.56 : h * 0.1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4;
      if (dstRgba[off + 3] < 40) continue;

      // When called before face swap, allow the jawline and neck to receive full recolor
      const nx = (x - faceCx) / Math.max(1, faceRx);
      const ny = (y - faceCy) / Math.max(1, faceRy);
      const ellipDist = nx * nx + ny * ny;

      const r = dstRgba[off];
      const g = dstRgba[off + 1];
      const b = dstRgba[off + 2];
      const [pY, pCb, pCr] = rgbToYCbCr(r, g, b);

      // Skin likelihood based on chroma distance + luma distance from model's sampled skin
      const chromaDist = Math.hypot(pCb - mCb, pCr - mCr);
      const lumaDist = Math.abs(pY - mY);

      if (chromaDist > 35 || lumaDist > 92) continue;

      // Warm human skin check (Cr > Cb, Cr >= 126, Cb <= 142) to leave blue/green/magenta sarees untouched
      if (pCr < 126 || pCb > 142 || pCr <= pCb) continue;

      const chromaWeight = clamp(1 - chromaDist / 35, 0, 1);
      const lumaWeight = clamp(1 - lumaDist / 92, 0, 1);
      // Give full recoloring to neck (y > chin.y), arms and hands
      const faceEdgeWeight = ellipDist < 0.65 ? 0.35 : 1.0;
      const weight = chromaWeight * lumaWeight * faceEdgeWeight * 0.94;

      if (weight <= 0.02) continue;

      const newY = pY + dY * weight * 0.92;
      const newCb = pCb + dCb * weight;
      const newCr = pCr + dCr * weight;
      const [nr, ng, nb] = yCbCrToRgb(newY, newCb, newCr);

      dstRgba[off] = Math.round(nr);
      dstRgba[off + 1] = Math.round(ng);
      dstRgba[off + 2] = Math.round(nb);
    }
  }
}

/**
 * Transfers subtle hair tone & texture from the user's portrait onto the model's
 * hair crown/sides using a smooth elliptical mask strictly above the forehead,
 * avoiding any rectangular patch or forehead smudging.
 */
export function blendUserHairTexture(
  srcRgba: Uint8ClampedArray,
  sw: number,
  sh: number,
  srcPts: Landmark3D[],
  dstRgba: Uint8ClampedArray,
  dw: number,
  dh: number,
  dstPts: Landmark3D[]
): void {
  const sForehead = srcPts[10];
  const sLeft = srcPts[234];
  const sRight = srcPts[454];
  const dForehead = dstPts[10];
  const dLeft = dstPts[234];
  const dRight = dstPts[454];
  if (!sForehead || !sLeft || !sRight || !dForehead || !dLeft || !dRight) return;

  const sFaceW = Math.hypot(sRight.x - sLeft.x, sRight.y - sLeft.y);
  const dFaceW = Math.hypot(dRight.x - dLeft.x, dRight.y - dLeft.y);
  if (sFaceW < 10 || dFaceW < 10) return;

  // Sample median dark hair RGB above user's forehead
  const sHairY = Math.max(2, Math.round(sForehead.y - sFaceW * 0.32));
  const sHairX = Math.round((sLeft.x + sRight.x) * 0.5);
  const hrs: number[] = [];
  const hgs: number[] = [];
  const hbs: number[] = [];
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      const px = clamp(sHairX + dx, 0, sw - 1);
      const py = clamp(sHairY + dy, 0, sh - 1);
      const off = (py * sw + px) * 4;
      if (srcRgba[off + 3] < 200) continue;
      const r = srcRgba[off];
      const g = srcRgba[off + 1];
      const b = srcRgba[off + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma > 155) continue;
      hrs.push(r);
      hgs.push(g);
      hbs.push(b);
    }
  }
  if (hrs.length < 12) return;
  hrs.sort((a, b) => a - b);
  hgs.sort((a, b) => a - b);
  hbs.sort((a, b) => a - b);
  const mid = Math.floor(hrs.length / 2);
  const [uY, uCb, uCr] = rgbToYCbCr(hrs[mid], hgs[mid], hbs[mid]);

  const dCx = (dLeft.x + dRight.x) * 0.5;
  const crownCy = dForehead.y - dFaceW * 0.28;
  const rx = dFaceW * 0.72;
  const ry = dFaceW * 0.45;
  const minX = Math.max(0, Math.floor(dCx - rx));
  const maxX = Math.min(dw - 1, Math.ceil(dCx + rx));
  const minY = Math.max(0, Math.floor(crownCy - ry));
  const maxY = Math.min(dh - 1, Math.ceil(dForehead.y - dFaceW * 0.04));

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const off = (y * dw + x) * 4;
      if (dstRgba[off + 3] < 100) continue;

      const ex = (x - dCx) / Math.max(1, rx);
      const ey = (y - crownCy) / Math.max(1, ry);
      const ellip = ex * ex + ey * ey;
      if (ellip >= 1) continue;

      const r = dstRgba[off];
      const g = dstRgba[off + 1];
      const b = dstRgba[off + 2];
      const [pY, pCb, pCr] = rgbToYCbCr(r, g, b);

      // Strictly target dark hair pixels only (leave forehead skin, sindoor & jasmine untouched)
      if (pY > 95 || pCr > 142) continue;

      const falloff = clamp(1 - ellip, 0, 1);
      const wBlend = 0.55 * falloff;
      const [nr, ng, nb] = yCbCrToRgb(
        pY * (1 - wBlend * 0.5) + uY * (wBlend * 0.5),
        pCb * (1 - wBlend) + uCb * wBlend,
        pCr * (1 - wBlend) + uCr * wBlend
      );
      dstRgba[off] = Math.round(nr);
      dstRgba[off + 1] = Math.round(ng);
      dstRgba[off + 2] = Math.round(nb);
    }
  }
}
