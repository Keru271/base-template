/**
 * Miordr Base Template — Core Storefront API Client
 * Automatically injects tenant headers (x-store-id, x-store-slug, x-store-host)
 * on both server (RSC) and client requests, and forwards auth credentials.
 */

export function getApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001').replace(/\/+$/, '');
}

const TOKEN_STORAGE_KEY = 'miordr_customer_token';
const CART_TOKEN_STORAGE_KEY = 'miordr_cart_token';

export function getStoredCustomerToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredCustomerToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getStoredCartToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(CART_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredCartToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.localStorage.setItem(CART_TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(CART_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function getTenantHeaders(): Promise<Record<string, string>> {
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (typeof window === 'undefined') {
    try {
      const { headers } = await import('next/headers');
      const headersList = await headers();
      const storeId = headersList.get('x-store-id') || process.env.NEXT_PUBLIC_STORE_ID || '';
      const storeSlug = headersList.get('x-store-slug') || process.env.NEXT_PUBLIC_STORE_SLUG || '';
      const storeHost = headersList.get('x-store-host') || '';
      if (storeId) h['x-store-id'] = storeId;
      if (storeSlug) h['x-store-slug'] = storeSlug;
      if (storeHost) h['x-store-host'] = storeHost;
    } catch {
      if (process.env.NEXT_PUBLIC_STORE_ID) h['x-store-id'] = process.env.NEXT_PUBLIC_STORE_ID;
      if (process.env.NEXT_PUBLIC_STORE_SLUG) h['x-store-slug'] = process.env.NEXT_PUBLIC_STORE_SLUG;
    }
  } else {
    if (process.env.NEXT_PUBLIC_STORE_ID) h['x-store-id'] = process.env.NEXT_PUBLIC_STORE_ID;
    if (process.env.NEXT_PUBLIC_STORE_SLUG) h['x-store-slug'] = process.env.NEXT_PUBLIC_STORE_SLUG;
    if (window.location?.host) h['x-store-host'] = window.location.host;

    const token = getStoredCustomerToken();
    if (token) h['Authorization'] = `Bearer ${token}`;

    const cartToken = getStoredCartToken();
    if (cartToken) h['x-cart-token'] = cartToken;
  }

  if (process.env.NEXT_PUBLIC_STOREFRONT_KEY) {
    h['X-Storefront-Key'] = process.env.NEXT_PUBLIC_STOREFRONT_KEY;
  }

  return h;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const tenantHeaders = await getTenantHeaders();
  const url = path.startsWith('http') ? path : `${getApiBase()}${path}`;

  const res = await fetch(url, {
    ...options,
    credentials: typeof window !== 'undefined' ? 'include' : undefined,
    cache: options.cache ?? 'no-store',
    headers: {
      ...tenantHeaders,
      ...((options.headers as Record<string, string>) || {}),
    },
  });

  if (!res.ok) {
    let message = `API error ${res.status}: ${path}`;
    let data: unknown = undefined;
    try {
      data = await res.json();
      if (data && typeof data === 'object' && 'message' in data && typeof (data as { message?: unknown }).message === 'string') {
        message = (data as { message: string }).message;
      }
    } catch {
      // keep default message
    }
    throw new ApiError(message, res.status, data);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return (await res.json()) as T;
}

export function buildQuery(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}
