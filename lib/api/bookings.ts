import { apiFetch, buildQuery } from './client';
import type { ServiceBooking } from './types';

export async function getCustomerBookings(email: string): Promise<ServiceBooking[]> {
  try {
    const res = await apiFetch<{ bookings?: ServiceBooking[] }>(
      `/api/storefront/bookings${buildQuery({ email })}`
    );
    return res.bookings || [];
  } catch {
    return [];
  }
}

export async function createServiceBooking(payload: {
  productId?: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  scheduledAt: string;
  durationMin?: number;
}): Promise<{ success: boolean; booking: ServiceBooking }> {
  return apiFetch('/api/storefront/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
