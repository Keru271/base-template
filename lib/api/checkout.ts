import { apiFetch } from './client';
import type { CustomerOrder, PaymentMethod } from './types';

type PaymentGatewayConfig = {
  enabled?: boolean;
  isPrimary?: boolean;
  keyId?: string | null;
  clientId?: string | null;
  fee?: number;
};

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  try {
    const res = await apiFetch<
      | PaymentMethod[]
      | {
          methods?: PaymentMethod[];
          paymentMethods?: PaymentMethod[];
          gateways?: {
            razorpay?: PaymentGatewayConfig;
            paypal?: PaymentGatewayConfig;
            cod?: PaymentGatewayConfig;
          };
        }
    >('/api/storefront/checkout/payment-methods');
    if (Array.isArray(res)) return res;
    if (res.methods || res.paymentMethods) return res.methods || res.paymentMethods || [];
    if (res.gateways) {
      const { razorpay, paypal, cod } = res.gateways;
      const methods: Array<PaymentMethod & { _primary?: boolean }> = [];
      if (razorpay?.enabled) {
        methods.push({
          id: 'RAZORPAY',
          code: 'RAZORPAY',
          name: 'Online Payment (Razorpay / UPI / Cards)',
          description: 'UPI, NetBanking, Cards & Wallets',
          enabled: true,
          publicKey: razorpay.keyId ?? undefined,
          _primary: razorpay.isPrimary,
        });
      }
      if (paypal?.enabled) {
        methods.push({
          id: 'PAYPAL',
          code: 'PAYPAL',
          name: 'PayPal',
          description: 'PayPal Wallet, Credit & Cards',
          enabled: true,
          publicKey: paypal.clientId ?? undefined,
          _primary: paypal.isPrimary,
        });
      }
      if (cod?.enabled) {
        methods.push({
          id: 'COD',
          code: 'COD',
          name: 'Cash on Delivery (COD)',
          description: cod.fee ? `Pay when your order arrives (+${cod.fee} fee).` : 'Pay when your order arrives.',
          enabled: true,
        });
      }
      methods.sort((a, b) => Number(Boolean(b._primary)) - Number(Boolean(a._primary)));
      return methods.map(({ _primary: _, ...method }) => method);
    }
    return [];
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
