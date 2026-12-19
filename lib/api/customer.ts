import { apiFetch, setStoredCustomerToken } from './client';
import type { CustomerAddress, CustomerOrder, CustomerProfile } from './types';

export async function registerCustomer(payload: {
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ customer?: CustomerProfile; token?: string; accessToken?: string }> {
  const res = await apiFetch<{ customer?: CustomerProfile; token?: string; accessToken?: string }>(
    '/api/storefront/customer/register',
    { method: 'POST', body: JSON.stringify(payload) }
  );
  const tok = res.token || res.accessToken;
  if (tok) setStoredCustomerToken(tok);
  return res;
}

export async function loginCustomer(payload: {
  email: string;
  password: string;
}): Promise<{ customer?: CustomerProfile; token?: string; accessToken?: string }> {
  const res = await apiFetch<{ customer?: CustomerProfile; token?: string; accessToken?: string }>(
    '/api/storefront/customer/login',
    { method: 'POST', body: JSON.stringify(payload) }
  );
  const tok = res.token || res.accessToken;
  if (tok) setStoredCustomerToken(tok);
  return res;
}

export async function logoutCustomer(): Promise<void> {
  try {
    await apiFetch('/api/storefront/customer/logout', { method: 'POST', body: JSON.stringify({}) });
  } finally {
    setStoredCustomerToken(null);
  }
}

export async function forgotPassword(email: string): Promise<{ message?: string }> {
  return apiFetch('/api/storefront/customer/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function verifyOtp(payload: { email: string; otp: string }): Promise<{ valid?: boolean; token?: string }> {
  return apiFetch('/api/storefront/customer/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function resetPassword(payload: {
  email: string;
  otp?: string;
  token?: string;
  newPassword: string;
  password?: string;
}): Promise<{ success?: boolean; message?: string }> {
  return apiFetch('/api/storefront/customer/reset-password', {
    method: 'POST',
    body: JSON.stringify({ ...payload, password: payload.password || payload.newPassword }),
  });
}

export async function getCustomerProfile(): Promise<CustomerProfile | null> {
  try {
    const res = await apiFetch<CustomerProfile | { customer?: CustomerProfile; user?: CustomerProfile }>(
      '/api/storefront/customer/me'
    );
    if (res && typeof res === 'object') {
      if ('customer' in res && res.customer) return res.customer;
      if ('user' in res && res.user) return res.user;
    }
    return res as CustomerProfile;
  } catch {
    return null;
  }
}

export async function updateCustomerProfile(payload: {
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
}): Promise<CustomerProfile> {
  const res = await apiFetch<CustomerProfile | { customer?: CustomerProfile }>(
    '/api/storefront/customer/me',
    { method: 'PUT', body: JSON.stringify(payload) }
  );
  if (res && typeof res === 'object' && 'customer' in res && res.customer) return res.customer;
  return res as CustomerProfile;
}

export async function getCustomerAddresses(): Promise<CustomerAddress[]> {
  try {
    const res = await apiFetch<CustomerAddress[] | { addresses?: CustomerAddress[] }>(
      '/api/storefront/customer/addresses'
    );
    return Array.isArray(res) ? res : res.addresses || [];
  } catch {
    return [];
  }
}

export async function addCustomerAddress(payload: CustomerAddress): Promise<CustomerAddress> {
  return apiFetch('/api/storefront/customer/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCustomerAddress(id: string, payload: Partial<CustomerAddress>): Promise<CustomerAddress> {
  return apiFetch(`/api/storefront/customer/addresses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteCustomerAddress(id: string): Promise<void> {
  await apiFetch(`/api/storefront/customer/addresses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function setDefaultCustomerAddress(id: string): Promise<void> {
  await apiFetch(`/api/storefront/customer/addresses/${encodeURIComponent(id)}/default`, {
    method: 'PUT',
  });
}

export async function getCustomerOrders(): Promise<CustomerOrder[]> {
  try {
    const res = await apiFetch<CustomerOrder[] | { orders?: CustomerOrder[] }>(
      '/api/storefront/customer/orders'
    );
    return Array.isArray(res) ? res : res.orders || [];
  } catch {
    return [];
  }
}

export async function getCustomerOrderById(id: string): Promise<CustomerOrder | null> {
  try {
    const res = await apiFetch<CustomerOrder | { order?: CustomerOrder }>(
      `/api/storefront/customer/orders/${encodeURIComponent(id)}`
    );
    if (res && typeof res === 'object' && 'order' in res && res.order) return res.order;
    return res as CustomerOrder;
  } catch {
    return null;
  }
}
