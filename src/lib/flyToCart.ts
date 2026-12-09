'use client';

let lastClickedEl: HTMLElement | null = null;
let listenerAttached = false;

export function attachFlyToCartTracker() {
  if (typeof window === 'undefined' || listenerAttached) return;
  listenerAttached = true;
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target instanceof HTMLElement) {
        lastClickedEl = e.target;
      }
    },
    { capture: true, passive: true }
  );
}

function findBestSourceRect(explicitEl?: HTMLElement | null): DOMRect | null {
  const el = explicitEl || lastClickedEl || (document.activeElement as HTMLElement | null);
  if (!el) return null;

  // Try to find a nearby product image inside the same card
  const card = el.closest(
    '[data-product-card], article, .group, .bg-white, [class*="grid"]'
  );
  if (card) {
    const imgs = Array.from(card.querySelectorAll('img'));
    for (const img of imgs) {
      if (img.getAttribute('aria-hidden') === 'true') continue;
      const r = img.getBoundingClientRect();
      if (
        r.width > 24 &&
        r.height > 24 &&
        r.width < window.innerWidth * 0.65 &&
        r.top < window.innerHeight &&
        r.bottom > 0
      ) {
        return r;
      }
    }
  }

  const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) return r;
  return null;
}

export function triggerFlyToCart(
  imageSrc: string,
  sourceEl?: HTMLElement | null,
  delay = 0
) {
  if (typeof window === 'undefined' || !imageSrc) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const bagBtn = document.querySelector(
    '[data-cart-bag="true"], [aria-label^="Shopping bag"]'
  ) as HTMLElement | null;
  if (!bagBtn) return;

  const sr = findBestSourceRect(sourceEl);
  if (!sr) return;
  const br = bagBtn.getBoundingClientRect();
  if (br.width === 0 && br.height === 0) return;

  // Compact mini-card dimensions centered on the source element
  const w = 92;
  const h = 116;
  const startLeft = sr.left + (sr.width - w) / 2;
  const startTop = sr.top + (sr.height - h) / 2;

  const card = document.createElement('div');
  card.style.position = 'fixed';
  card.style.left = `${startLeft}px`;
  card.style.top = `${startTop}px`;
  card.style.width = `${w}px`;
  card.style.height = `${h}px`;
  card.style.zIndex = '9999';
  card.style.pointerEvents = 'none';
  card.style.borderRadius = '12px';
  card.style.overflow = 'hidden';
  card.style.border = '2px solid rgba(255,255,255,0.95)';
  card.style.backgroundColor = '#FAF8F5';
  card.style.boxShadow = '0 14px 30px rgba(24,21,18,0.28)';

  const img = document.createElement('img');
  img.src = imageSrc;
  img.alt = '';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.objectFit = 'cover';
  img.style.display = 'block';
  card.appendChild(img);

  document.body.appendChild(card);

  const dx = br.left + br.width / 2 - (startLeft + w / 2);
  const dy = br.top + br.height / 2 - (startTop + h / 2);
  const lift = Math.min(150, 0.32 * Math.abs(dy) + 55);

  const anim = card.animate(
    [
      {
        transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
        opacity: 1,
      },
      {
        transform: `translate3d(${dx * 0.45}px, ${dy * 0.45 - lift}px, 0) scale(0.72) rotate(-8deg)`,
        opacity: 0.96,
        offset: 0.48,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.22) rotate(-16deg)`,
        opacity: 0,
      },
    ],
    {
      duration: 420,
      delay,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }
  );

  anim.onfinish = () => {
    card.remove();
    bagBtn.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.22)' },
        { transform: 'scale(0.95)' },
        { transform: 'scale(1)' },
      ],
      { duration: 220, easing: 'ease-out' }
    );
  };
}
