import { apiFetch } from './client';
import type { WishlistItem } from './types';

function unwrapWishlist(res: unknown): WishlistItem[] {
  if (Array.isArray(res)) return res as WishlistItem[];
  if (res && typeof res === 'object') {
    const obj = res as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items as WishlistItem[];
    if (Array.isArray(obj.wishlist)) return obj.wishlist as WishlistItem[];
  }
  return [];
}

export async function getWishlist(): Promise<WishlistItem[]> {
  try {
    const res = await apiFetch('/api/storefront/wishlist');
    return unwrapWishlist(res);
  } catch {
    return [];
  }
}

export async function addToWishlist(productId: string, variantId?: string | null): Promise<WishlistItem[]> {
  const res = await apiFetch('/api/storefront/wishlist/add', {
    method: 'POST',
    body: JSON.stringify({ productId, variantId: variantId || undefined }),
  });
  return unwrapWishlist(res);
}

export async function removeFromWishlist(productId: string): Promise<WishlistItem[]> {
  const res = await apiFetch('/api/storefront/wishlist/remove', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
  return unwrapWishlist(res);
}

export async function clearWishlist(): Promise<void> {
  await apiFetch('/api/storefront/wishlist/clear', { method: 'POST', body: JSON.stringify({}) });
}
