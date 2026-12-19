import { apiFetch } from './client';
import type { Discount } from './types';

export async function validateDiscount(payload: {
  code: string;
  subtotal?: number;
  cartToken?: string;
  items?: Array<{ productId: string; quantity: number; price: number }>;
}): Promise<{ valid: boolean; discount?: Discount; discountAmount?: number; message?: string }> {
  return apiFetch('/api/storefront/discounts/validate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getAutomaticDiscounts(): Promise<Discount[]> {
  try {
    const res = await apiFetch<Discount[] | { discounts?: Discount[] }>('/api/storefront/discounts/automatic');
    return Array.isArray(res) ? res : res.discounts || [];
  } catch {
    return [];
  }
}

export async function getEligibleDiscounts(): Promise<Discount[]> {
  try {
    const res = await apiFetch<Discount[] | { discounts?: Discount[]; coupons?: Discount[] }>('/api/storefront/discounts/eligible');
    if (Array.isArray(res)) return res;
    return res.discounts || res.coupons || [];
  } catch {
    return [];
  }
}

export async function getProductDiscounts(productIdOrSlug: string): Promise<Discount[]> {
  try {
    const res = await apiFetch<Discount[] | { discounts?: Discount[]; coupons?: Discount[] }>(
      `/api/storefront/discounts/product/${encodeURIComponent(productIdOrSlug)}`
    );
    if (Array.isArray(res)) return res;
    return res.discounts || res.coupons || [];
  } catch {
    return [];
  }
}
