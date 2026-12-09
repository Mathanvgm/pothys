import type { NewArrivalProduct } from '@/data/content';

export const PENDING_CART_STORAGE_KEY = 'snehalayaa_pending_cart_action';

export interface PendingCartAction {
  product: NewArrivalProduct;
  quantity: number;
  destination: string;
  timestamp: number;
}

/**
 * Save pending cart product and desired destination before redirecting to Sign Up.
 */
export function setPendingCartAction(product: NewArrivalProduct, quantity = 1, destination = '/checkout'): void {
  if (typeof window === 'undefined') return;
  try {
    const data: PendingCartAction = {
      product,
      quantity: Math.max(1, quantity),
      destination,
      timestamp: Date.now(),
    };
    localStorage.setItem(PENDING_CART_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to store pending cart action:', err);
  }
}

/**
 * Retrieve pending cart action if present.
 */
export function getPendingCartAction(): PendingCartAction | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PENDING_CART_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingCartAction;
    if (parsed && parsed.product && parsed.product.id) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to read pending cart action:', err);
  }
  return null;
}

/**
 * Clear pending cart action after execution.
 */
export function clearPendingCartAction(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_CART_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear pending cart action:', err);
  }
}

