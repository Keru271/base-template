import { apiFetch } from './client';
import type { CustomerOrder, PaymentMethod } from './types';

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  try {
    const res = await apiFetch<PaymentMethod[] | { methods?: PaymentMethod[]; paymentMethods?: PaymentMethod[] }>(
      '/api/storefront/checkout/payment-methods'
    );
    if (Array.isArray(res)) return res;
    return res.methods || res.paymentMethods || [];
  } catch {
    return [];
  }
}

export async function getCheckoutSummary(payload: Record<string, unknown>): Promise<{
  subtotal: number;
  discount: number;
  giftCardDiscount?: number;
  shipping: number;
  tax: number;
  total: number;
  currency?: string;
}> {
  return apiFetch('/api/storefront/checkout/summary', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createRazorpayOrder(payload: Record<string, unknown>) {
  return apiFetch<{ orderId?: string; id?: string; amount: number; currency: string; keyId?: string }>(
    '/api/storefront/checkout/razorpay/create-order',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function verifyRazorpayPayment(payload: Record<string, unknown>) {
  return apiFetch<{ success: boolean; order?: CustomerOrder; orderNumber?: string }>(
    '/api/storefront/checkout/razorpay/verify',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function createPaypalOrder(payload: Record<string, unknown>) {
  return apiFetch<{ id?: string; orderId?: string; approveUrl?: string }>(
    '/api/storefront/checkout/paypal/create-order',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function capturePaypalOrder(payload: Record<string, unknown>) {
  return apiFetch<{ success: boolean; order?: CustomerOrder; orderNumber?: string }>(
    '/api/storefront/checkout/paypal/capture-order',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function processCheckoutPayment(payload: Record<string, unknown>) {
  return apiFetch<{ success?: boolean; order?: CustomerOrder; orderNumber?: string; message?: string }>(
    '/api/storefront/checkout/payment',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function getOrderConfirmation(orderNumber: string): Promise<CustomerOrder | null> {
  try {
    const res = await apiFetch<CustomerOrder | { order?: CustomerOrder }>(
      `/api/storefront/checkout/order-confirmation/${encodeURIComponent(orderNumber)}`
    );
    if (res && typeof res === 'object' && 'order' in res && res.order) return res.order;
    return res as CustomerOrder;
  } catch {
    return null;
  }
}
