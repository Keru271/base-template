import { apiFetch } from './client';
import type { GiftCardResult } from './types';

export async function checkGiftCardBalance(code: string): Promise<GiftCardResult> {
  return apiFetch<GiftCardResult>('/api/storefront/gift-cards/check-balance', {
    method: 'POST',
    body: JSON.stringify({ code: code.trim().toUpperCase() }),
  });
}

export async function applyGiftCard(payload: {
  code: string;
  amount?: number;
  cartSubtotal?: number;
}): Promise<GiftCardResult> {
  return apiFetch<GiftCardResult>('/api/storefront/gift-cards/apply', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      code: payload.code.trim().toUpperCase(),
    }),
  });
}
