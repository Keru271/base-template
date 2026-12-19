import { apiFetch } from './client';
import type { CustomerAddress, CustomerOrder, PaymentMethod, ShippingRateQuote } from './types';

const BASE = '/api/v1/storefront';

export async function getCheckoutConfig() {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-config`);
}

export async function createCheckoutSession(payload: Record<string, unknown>) {
  return apiFetch<{ token: string; session?: Record<string, unknown> }>(`${BASE}/checkout-sessions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCheckoutSession(token: string) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}`);
}

export async function updateSessionCustomer(token: string, payload: { email: string; name?: string; phone?: string }) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}/customer`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function updateSessionAddress(
  token: string,
  payload: { shippingAddress: CustomerAddress; billingAddress?: CustomerAddress }
) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}/address`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function getSessionShippingMethods(token: string): Promise<ShippingRateQuote[]> {
  const res = await apiFetch<ShippingRateQuote[] | { methods?: ShippingRateQuote[] }>(
    `${BASE}/checkout-sessions/${encodeURIComponent(token)}/shipping-methods`
  );
  return Array.isArray(res) ? res : res.methods || [];
}

export async function selectSessionShippingMethod(token: string, methodId: string) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}/shipping`, {
    method: 'POST',
    body: JSON.stringify({ methodId }),
  });
}

export async function applySessionCoupon(token: string, code: string) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}/coupons`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export async function removeSessionCoupon(token: string, code: string) {
  return apiFetch<Record<string, unknown>>(
    `${BASE}/checkout-sessions/${encodeURIComponent(token)}/coupons/${encodeURIComponent(code)}`,
    { method: 'DELETE' }
  );
}

export async function getSessionPaymentMethods(token: string): Promise<PaymentMethod[]> {
  const res = await apiFetch<PaymentMethod[] | { methods?: PaymentMethod[] }>(
    `${BASE}/checkout-sessions/${encodeURIComponent(token)}/payment-methods`
  );
  return Array.isArray(res) ? res : res.methods || [];
}

export async function createSessionPaymentAttempt(token: string, payload: Record<string, unknown>) {
  return apiFetch<Record<string, unknown>>(
    `${BASE}/checkout-sessions/${encodeURIComponent(token)}/payment-attempts`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function verifySessionPaymentAttempt(token: string, attemptId: string, payload: Record<string, unknown>) {
  return apiFetch<Record<string, unknown>>(
    `${BASE}/checkout-sessions/${encodeURIComponent(token)}/payment-attempts/${encodeURIComponent(attemptId)}/verify`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function cancelCheckoutSession(token: string) {
  return apiFetch<Record<string, unknown>>(`${BASE}/checkout-sessions/${encodeURIComponent(token)}/cancel`, {
    method: 'POST',
  });
}

export async function getV1Order(orderNumber: string): Promise<CustomerOrder | null> {
  try {
    return await apiFetch<CustomerOrder>(`${BASE}/orders/${encodeURIComponent(orderNumber)}`);
  } catch {
    return null;
  }
}
