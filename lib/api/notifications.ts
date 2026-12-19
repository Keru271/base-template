import { apiFetch } from './client';

export async function subscribeBackInStock(payload: {
  productId: string;
  variantId?: string;
  email: string;
  phone?: string;
}): Promise<{ success?: boolean; message?: string }> {
  return apiFetch('/api/storefront/product-notifications', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
