import { apiFetch } from './client';
import type {
  ShipmentTracking,
  ShippingRateQuote,
  ShippingServiceabilityResponse,
} from './types';

export async function checkShippingServiceability(payload: {
  pincode: string;
  weight?: number;
  cod?: boolean;
}): Promise<ShippingServiceabilityResponse> {
  return apiFetch<ShippingServiceabilityResponse>('/api/storefront/shipping/serviceability', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getShippingQuotes(payload: {
  pincode: string;
  postalCode?: string;
  weight?: number;
  subtotal?: number;
  cod?: boolean;
}): Promise<ShippingRateQuote[]> {
  try {
    const res = await apiFetch<ShippingRateQuote[] | { quotes?: ShippingRateQuote[]; rates?: ShippingRateQuote[] }>(
      '/api/storefront/shipping/quotes',
      { method: 'POST', body: JSON.stringify(payload) }
    );
    if (Array.isArray(res)) return res;
    return res.quotes || res.rates || [];
  } catch {
    return [];
  }
}

export async function trackShipment(awb: string): Promise<ShipmentTracking> {
  return apiFetch<ShipmentTracking>(`/api/storefront/shipping/track/${encodeURIComponent(awb.trim())}`);
}
