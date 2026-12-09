import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { existsSync } from 'fs';
import path from 'path';
import * as ort from 'onnxruntime-node';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SRC_BYTES = 112 * 112 * 3;
const DST_BYTES = 256 * 256 * 3;
const EXPECTED_BYTES = SRC_BYTES + DST_BYTES;
const MAX_EMBEDDING_CACHE = 40;

interface FaceSwapSessions {
  arcface: ort.InferenceSession;
  hyperswap: ort.InferenceSession;
}

const globalForSwap = globalThis as unknown as {
  __snehalayaaFaceSwapSessions?: Promise<FaceSwapSessions>;
  __snehalayaaEmbeddingCache?: Map<string, Float32Array>;
};

const embeddingCache =
  globalForSwap.__snehalayaaEmbeddingCache ??
  (globalForSwap.__snehalayaaEmbeddingCache = new Map<string, Float32Array>());

async function getSessions(): Promise<FaceSwapSessions> {
  if (!globalForSwap.__snehalayaaFaceSwapSessions) {
    globalForSwap.__snehalayaaFaceSwapSessions = (async () => {
      const modelsDir = path.resolve(process.cwd(), 'models');
      const arcPath = path.join(modelsDir, 'arcface_w600k_r50.onnx');
      const hsPath = path.join(modelsDir, 'hyperswap_1c_256.onnx');

      if (!existsSync(arcPath) || !existsSync(hsPath)) {
        throw new Error('Face swap ONNX models are missing in website/models/');
      }

      const [arcface, hyperswap] = await Promise.all([
        ort.InferenceSession.create(arcPath),
        ort.InferenceSession.create(hsPath),
      ]);
      return { arcface, hyperswap };
    })().catch((err) => {
      globalForSwap.__snehalayaaFaceSwapSessions = undefined;
      throw err;
    });
  }
  return globalForSwap.__snehalayaaFaceSwapSessions;
}

function rgbBytesToNchwFloat(rgb: Uint8Array, size: number): Float32Array {
  const pxCount = size * size;
  const out = new Float32Array(3 * pxCount);
  for (let i = 0; i < pxCount; i++) {
    const p3 = i * 3;
    out[i] = (rgb[p3] - 127.5) / 127.5;
    out[pxCount + i] = (rgb[p3 + 1] - 127.5) / 127.5;
    out[pxCount * 2 + i] = (rgb[p3 + 2] - 127.5) / 127.5;
  }
  return out;
}

function cacheEmbedding(key: string, emb: Float32Array): void {
  if (embeddingCache.size >= MAX_EMBEDDING_CACHE) {
    const oldest = embeddingCache.keys().next().value;
    if (oldest) embeddingCache.delete(oldest);
  }
  embeddingCache.set(key, emb);
}

/**
 * Runs local ONNX Runtime neural face swap (ArcFace ResNet50 + HyperSwap 1C 256)
 * on pre-aligned 112x112 source and 256x256 target RGB crops.
 * Top-level `sharp` is intentionally not used here so it never collides
 * with `@imgly/background-removal-node`'s bundled native sharp/libvips binary.
 */
async function runHyperSwapOnAlignedCrops(payload: Uint8Array): Promise<Uint8Array> {
  if (payload.byteLength !== EXPECTED_BYTES) {
    throw new Error(`Invalid payload length ${payload.byteLength}, expected ${EXPECTED_BYTES}`);
  }

  const srcRgb = payload.subarray(0, SRC_BYTES);
  const dstRgb = payload.subarray(SRC_BYTES, EXPECTED_BYTES);
  const { arcface, hyperswap } = await getSessions();

  // Cache source ArcFace embedding so trying multiple saree angles reuses identity vector cleanly
  const srcKey = createHash('sha256').update(srcRgb).digest('hex');
  let normedEmbedding = embeddingCache.get(srcKey);

  if (!normedEmbedding) {
    const arcTensor = new ort.Tensor(
      'float32',
      rgbBytesToNchwFloat(srcRgb, 112),
      [1, 3, 112, 112]
    );
    const arcOut = await arcface.run({ input: arcTensor });
    const rawEmb = arcOut.output.data as Float32Array;

    let normSq = 0;
    for (let i = 0; i < rawEmb.length; i++) {
      normSq += rawEmb[i] * rawEmb[i];
    }
    const invNorm = 1 / (Math.sqrt(normSq) || 1);
    normedEmbedding = new Float32Array(rawEmb.length);
    for (let i = 0; i < rawEmb.length; i++) {
      normedEmbedding[i] = rawEmb[i] * invNorm;
    }
    cacheEmbedding(srcKey, normedEmbedding);
  }

  const hsOut = await hyperswap.run({
    source: new ort.Tensor('float32', normedEmbedding, [1, normedEmbedding.length]),
    target: new ort.Tensor('float32', rgbBytesToNchwFloat(dstRgb, 256), [1, 3, 256, 256]),
  });

  const outChw = hsOut.output.data as Float32Array;
  const maskData = hsOut.mask.data as Float32Array;
  const pxCount = 256 * 256;
  const rgba = new Uint8Array(pxCount * 4);

  for (let i = 0; i < pxCount; i++) {
    const r = Math.round((outChw[i] + 1) * 127.5);
    const g = Math.round((outChw[pxCount + i] + 1) * 127.5);
    const b = Math.round((outChw[pxCount * 2 + i] + 1) * 127.5);
    const a = Math.round(maskData[i] * 255);

    const p4 = i * 4;
    rgba[p4] = r < 0 ? 0 : r > 255 ? 255 : r;
    rgba[p4 + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
    rgba[p4 + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    rgba[p4 + 3] = a < 0 ? 0 : a > 255 ? 255 : a;
  }

  return rgba;
}

export async function POST(request: NextRequest) {
  try {
    const buf = new Uint8Array(await request.arrayBuffer());
    if (buf.byteLength !== EXPECTED_BYTES) {
      return NextResponse.json(
        { error: `Invalid crop payload (${buf.byteLength} bytes)` },
        { status: 400 }
      );
    }

    const rgba = await runHyperSwapOnAlignedCrops(buf);
    return new NextResponse(Buffer.from(rgba), {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[api/face-swap] error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Neural face swap failed' },
      { status: 500 }
    );
  }
}
