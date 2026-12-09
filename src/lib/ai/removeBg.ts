'use client';

/**
 * Downscales large user-uploaded photos before sending to `/api/remove-bg`
 * so the upload and server cutout complete quickly.
 */
async function downscaleIfNeeded(blob: Blob, maxDimension = 1100): Promise<Blob> {
  if (typeof window === 'undefined') return blob;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = objectUrl;
    });

    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) return blob;

    const longest = Math.max(w, h);
    if (
      longest <= maxDimension &&
      (blob.type === 'image/png' || blob.type === 'image/jpeg' || blob.type === 'image/webp')
    ) {
      return blob;
    }

    const scale = longest > maxDimension ? maxDimension / longest : 1;
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return blob;
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png', 0.92)
    );
    return pngBlob || blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Crops excess transparent margins around the cutout PNG so the cut-out girl's
 * feet or saree hem sit flush on top of the 360° turntable pedestal.
 */
async function trimTransparentMargins(blob: Blob): Promise<Blob> {
  if (typeof window === 'undefined') return blob;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode cutout image'));
      el.src = objectUrl;
    });

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return blob;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return blob;
    ctx.drawImage(img, 0, 0);

    const { data } = ctx.getImageData(0, 0, w, h);
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) return blob;

    const padX = Math.round((maxX - minX + 1) * 0.03);
    const padTop = Math.round((maxY - minY + 1) * 0.02);
    const cropX = Math.max(0, minX - padX);
    const cropY = Math.max(0, minY - padTop);
    const cropRight = Math.min(w - 1, maxX + padX);
    const cropW = cropRight - cropX + 1;
    const cropH = maxY - cropY + 1;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = cropW;
    outCanvas.height = cropH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return blob;
    outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    const trimmed = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob(resolve, 'image/png', 0.94)
    );
    return trimmed || blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Removes the background from a product image URL or uploaded photo via `/api/remove-bg`
 * and returns a browser object URL pointing to the trimmed transparent PNG cutout.
 */
export async function removeImageBackground(
  source: string | Blob,
  onProgress?: (pct: number) => void
): Promise<string> {
  let pct = 15;
  onProgress?.(pct);

  const timer =
    typeof window !== 'undefined' && onProgress
      ? window.setInterval(() => {
          pct = Math.min(92, pct + (pct < 60 ? 12 : 5));
          onProgress(pct);
        }, 350)
      : undefined;

  try {
    let response: Response;

    if (source instanceof Blob) {
      const prepared = await downscaleIfNeeded(source);
      const form = new FormData();
      form.append('image', prepared, 'upload.png');
      response = await fetch('/api/remove-bg', {
        method: 'POST',
        body: form,
      });
    } else if (source.startsWith('data:') || source.startsWith('blob:')) {
      const rawBlob = await (await fetch(source)).blob();
      const prepared = await downscaleIfNeeded(rawBlob);
      const form = new FormData();
      form.append('image', prepared, 'upload.png');
      response = await fetch('/api/remove-bg', {
        method: 'POST',
        body: form,
      });
    } else {
      response = await fetch(`/api/remove-bg?url=${encodeURIComponent(source)}`);
    }

    if (!response.ok) {
      throw new Error(`Background removal failed (${response.status})`);
    }

    const cutoutBlob = await response.blob();
    const trimmedBlob = await trimTransparentMargins(cutoutBlob);
    onProgress?.(100);
    return URL.createObjectURL(trimmedBlob);
  } finally {
    if (timer !== undefined) {
      window.clearInterval(timer);
    }
  }
}
