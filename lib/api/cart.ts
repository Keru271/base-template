import { apiFetch, getStoredCartToken, setStoredCartToken } from './client';
import type { Cart } from './types';

function normalizeCart(res: unknown): Cart {
  const obj = (res && typeof res === 'object' ? (res as Record<string, unknown>) : {}) || {};
  const raw = (obj.cart && typeof obj.cart === 'object' ? (obj.cart as Record<string, unknown>) : obj) || {};
  const token = (raw.cartToken || obj.cartToken || raw.id) as string | undefined;
  if (token) setStoredCartToken(token);

  const items = Array.isArray(raw.items) ? raw.items : [];
  const subtotal = Number(raw.subtotal ?? items.reduce((s: number, i: { price?: number; quantity?: number }) => s + Number(i.price || 0) * Number(i.quantity || 1), 0));
  const itemCount = Number(raw.itemCount ?? items.reduce((s: number, i: { quantity?: number }) => s + Number(i.quantity || 1), 0));
  const total = Number(raw.total ?? subtotal - Number(raw.discount || 0) + Number(raw.shipping || 0) + Number(raw.tax || 0));

  return {
    cartToken: token,
    id: raw.id as string | undefined,
    items,
    subtotal,
    discount: Number(raw.discount || 0),
    shipping: Number(raw.shipping || 0),
    tax: Number(raw.tax || 0),
    total,
    itemCount,
    currency: raw.currency as string | undefined,
    couponCode: (raw.couponCode as string | null) ?? null,
  };
}

export async function getCart(cartToken?: string): Promise<Cart> {
  const token = cartToken || getStoredCartToken();
  const path = token ? `/api/storefront/cart/${encodeURIComponent(token)}` : '/api/storefront/cart';
  const res = await apiFetch(path);
  return normalizeCart(res);
}

export async function addToCart(payload: {
  productId: string;
  variantId?: string | null;
  quantity?: number;
  cartToken?: string;
}): Promise<Cart> {
  const res = await apiFetch('/api/storefront/cart/add', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      quantity: payload.quantity ?? 1,
      cartToken: payload.cartToken || getStoredCartToken() || undefined,
    }),
  });
  return normalizeCart(res);
}

export async function updateCartItem(payload: {
  itemId?: string;
  productId?: string;
  variantId?: string | null;
  quantity: number;
  cartToken?: string;
}): Promise<Cart> {
  const res = await apiFetch('/api/storefront/cart/update', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      cartToken: payload.cartToken || getStoredCartToken() || undefined,
    }),
  });
  return normalizeCart(res);
}

export async function removeFromCart(payload: {
  itemId?: string;
  productId?: string;
  variantId?: string | null;
  cartToken?: string;
}): Promise<Cart> {
  const res = await apiFetch('/api/storefront/cart/remove', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      cartToken: payload.cartToken || getStoredCartToken() || undefined,
    }),
  });
  return normalizeCart(res);
}

export async function clearCart(cartToken?: string): Promise<Cart> {
  const res = await apiFetch('/api/storefront/cart/clear', {
    method: 'POST',
    body: JSON.stringify({
      cartToken: cartToken || getStoredCartToken() || undefined,
    }),
  });
  return normalizeCart(res);
}
