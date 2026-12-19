import { apiFetch } from './client';
import type { StorefrontThemeResponse, StoreInfo } from './types';

export async function getStorefrontTheme(): Promise<StorefrontThemeResponse> {
  try {
    return await apiFetch<StorefrontThemeResponse>('/api/storefront/theme');
  } catch {
    return {
      store: { name: 'Miordr Store', currency: 'USD' },
      theme: {
        primaryColor: '#121212',
        secondaryColor: '#666666',
        backgroundColor: '#ffffff',
        textColor: '#121212',
        headingFont: 'Inter',
        bodyFont: 'Inter',
      },
      sections: [],
      currency: 'USD',
    };
  }
}

export async function getStoreInfo(): Promise<StoreInfo | null> {
  try {
    const res = await apiFetch<StoreInfo | { store?: StoreInfo }>('/api/storefront/theme/info');
    if (res && typeof res === 'object' && 'store' in res && res.store) return res.store;
    return res as StoreInfo;
  } catch {
    return null;
  }
}
