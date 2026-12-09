import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { pathToFileURL } from 'url';
import { removeBackground } from '@imgly/background-removal-node';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_CACHE_ENTRIES = 60;
const cutoutCache = new Map<string, Buffer>();

function getNodeModelPublicPath(): string {
  const distDir = path.resolve(
    process.cwd(),
    'node_modules',
    '@imgly',
    'background-removal-node',
    'dist'
  );
  const href = pathToFileURL(distDir).href;
  return href.endsWith('/') ? href : `${href}/`;
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function normalizeImageMime(mimeOrExt: string): string {
  const lower = mimeOrExt.toLowerCase().split(';')[0].trim();
  if (lower === 'image/jpg' || lower === 'jpg' || lower === 'jpeg') return 'image/jpeg';
  if (lower === 'image/png' || lower === 'png') return 'image/png';
  if (lower === 'image/webp' || lower === 'webp') return 'image/webp';
  if (lower === 'image/jpeg') return 'image/jpeg';
  // `@imgly/background-removal-node` decodes `application/octet-stream` via sharp auto-detection
  return 'application/octet-stream';
}

function cacheSet(key: string, buf: Buffer): void {
  if (cutoutCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cutoutCache.keys().next().value;
    if (oldestKey) cutoutCache.delete(oldestKey);
  }
  cutoutCache.set(key, buf);
}

/**
 * Runs local ONNX segmentation via `@imgly/background-removal-node`.
 * Top-level `sharp` is intentionally not imported here so it never collides
 * with the nested `sharp` native libvips binary used by `@imgly/background-removal-node`.
 */
async function cutOutSubject(inputBuffer: Buffer, mimeType: string): Promise<Buffer> {
  const inputBlob = new Blob([new Uint8Array(inputBuffer)], {
    type: normalizeImageMime(mimeType),
  });
  const cutoutBlob = await removeBackground(inputBlob, {
    publicPath: getNodeModelPublicPath(),
    model: 'small',
    output: {
      format: 'image/png',
      quality: 0.92,
    },
  });

  return Buffer.from(await cutoutBlob.arrayBuffer());
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url');
  if (!rawUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const cached = cutoutCache.get(rawUrl);
  if (cached) {
    return new NextResponse(new Uint8Array(cached), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }

  try {
    let inputBuffer: Buffer;
    let mimeType = 'application/octet-stream';

    if (rawUrl.startsWith('/')) {
      const relPath = rawUrl.split('?')[0].replace(/^\/+/, '');
      const publicRoot = path.resolve(process.cwd(), 'public');
      const resolved = path.resolve(publicRoot, relPath);
      if (!resolved.startsWith(publicRoot + path.sep)) {
        return NextResponse.json({ error: 'Invalid path' }, { status: 403 });
      }
      inputBuffer = await readFile(resolved);
      mimeType = path.extname(resolved).replace('.', '');
    } else {
      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
      }

      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return NextResponse.json({ error: 'Unsupported protocol' }, { status: 400 });
      }

      if (isBlockedHostname(parsed.hostname)) {
        return NextResponse.json({ error: 'Blocked host' }, { status: 403 });
      }

      const upstream = await fetch(parsed.toString(), {
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { error: `Upstream returned ${upstream.status}` },
          { status: upstream.status }
        );
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        return NextResponse.json({ error: 'URL did not return an image' }, { status: 415 });
      }

      mimeType = contentType;
      inputBuffer = Buffer.from(await upstream.arrayBuffer());
    }

    const resultPng = await cutOutSubject(inputBuffer, mimeType);
    cacheSet(rawUrl, resultPng);

    return new NextResponse(new Uint8Array(resultPng), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (err) {
    console.error('remove-bg GET error:', err);
    return NextResponse.json({ error: 'Background removal failed' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image');
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: 'Missing image file' }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const resultPng = await cutOutSubject(inputBuffer, file.type || 'image/png');

    return new NextResponse(new Uint8Array(resultPng), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('remove-bg POST error:', err);
    return NextResponse.json({ error: 'Background removal failed' }, { status: 500 });
  }
}
