'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/api';
import { hasStoreAnalyticsConsent } from '@/components/theme/CookieConsentBanner';

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (hasStoreAnalyticsConsent()) {
      trackEvent('page_view', { path: pathname });
    }

    const onConsentUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ analytics?: boolean }>).detail;
      if (detail?.analytics) {
        trackEvent('page_view', { path: pathname });
      }
    };

    window.addEventListener('miordr:consent-updated', onConsentUpdate);
    return () => window.removeEventListener('miordr:consent-updated', onConsentUpdate);
  }, [pathname]);

  return null;
}
