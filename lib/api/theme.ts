import { apiFetch } from './client';
import type { StorefrontThemeResponse, StoreInfo } from './types';

function normalizeThemeResponse(raw: any): StorefrontThemeResponse {
  if (!raw || typeof raw !== 'object') {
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

  // Already nested shape
  if (raw.store && typeof raw.store === 'object' && raw.theme && typeof raw.theme === 'object') {
    const currency = raw.store.currency || raw.currency || 'USD';
    return {
      ...raw,
      store: { ...raw.store, currency },
      currency,
    };
  }

  // Flat shape returned by storefront-backend GET /api/storefront/theme
  const currency = raw.currency || 'USD';
  const bannerEnabled = Boolean(raw.notificationBannerEnabled);
  const bannerType = String(raw.notificationBannerType || 'MODAL').toUpperCase();
  const showAsBanner = bannerEnabled && (bannerType === 'BANNER' || bannerType === 'BOTH' || bannerType === 'BAR');
  const bannerMessage = raw.notificationBannerMessage || raw.notificationBannerTitle || '';
  const announcementText = raw.headerAnnouncement || (showAsBanner ? bannerMessage : '');

  let sections: any[] = [];
  if (Array.isArray(raw.sections)) {
    sections = raw.sections;
  } else if (raw.homeSectionsJson) {
    try {
      const parsed = typeof raw.homeSectionsJson === 'string' ? JSON.parse(raw.homeSectionsJson) : raw.homeSectionsJson;
      if (Array.isArray(parsed)) sections = parsed;
    } catch {
      sections = [];
    }
  }

  const bannerThemeColors: Record<string, { bg: string; fg: string }> = {
    indigo: { bg: '#4f46e5', fg: '#ffffff' },
    emerald: { bg: '#059669', fg: '#ffffff' },
    amber: { bg: '#d97706', fg: '#ffffff' },
    rose: { bg: '#e11d48', fg: '#ffffff' },
    dark: { bg: '#0f172a', fg: '#ffffff' },
    slate: { bg: '#0f172a', fg: '#ffffff' },
  };
  const bannerPalette = bannerThemeColors[String(raw.notificationBannerTheme || '').toLowerCase()];

  return {
    store: {
      id: raw.id,
      name: raw.storeName || raw.name || 'Miordr Store',
      slug: raw.slug,
      logo: raw.logo || raw.logoUrl || undefined,
      logoUrl: raw.logo || raw.logoUrl || undefined,
      favicon: raw.favicon || raw.faviconUrl || undefined,
      description: raw.description || undefined,
      currency,
      email: raw.contactEmail || raw.email || undefined,
      phone: raw.contactPhone || raw.phone || undefined,
      address: [raw.addressStreet, raw.addressCity, raw.addressState, raw.addressZip, raw.addressCountry]
        .filter(Boolean)
        .join(', ') || undefined,
      storefrontAiEnabled: raw.storefrontAiEnabled !== false,
    } as StoreInfo,
    theme: {
      primaryColor: raw.themePrimaryColor || '#121212',
      secondaryColor: raw.themeSecondaryColor || '#666666',
      backgroundColor: raw.themeBackgroundColor || '#ffffff',
      textColor: raw.themeTextColor || '#121212',
      accentColor: raw.themeAccentColor || raw.themePrimaryColor || '#121212',
      headingFont: raw.themeHeadingFont || 'Inter',
      bodyFont: raw.themeBodyFont || 'Inter',
      announcementBar: {
        enabled: Boolean(announcementText),
        text: announcementText || undefined,
        link: raw.notificationBannerButtonLink || undefined,
        bgColor: showAsBanner && bannerPalette ? bannerPalette.bg : undefined,
        textColor: showAsBanner && bannerPalette ? bannerPalette.fg : undefined,
      },
      notificationBanner: {
        enabled: bannerEnabled,
        type: bannerType,
        title: raw.notificationBannerTitle || undefined,
        message: raw.notificationBannerMessage || undefined,
        buttonText: raw.notificationBannerButtonText || undefined,
        buttonLink: raw.notificationBannerButtonLink || undefined,
        badge: raw.notificationBannerBadge || undefined,
        theme: raw.notificationBannerTheme || 'indigo',
      },
    } as any,
    sections,
    currency,
  };
}

export async function getStorefrontTheme(): Promise<StorefrontThemeResponse> {
  try {
    const raw = await apiFetch<any>('/api/storefront/theme');
    return normalizeThemeResponse(raw);
  } catch {
    return normalizeThemeResponse(null);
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
