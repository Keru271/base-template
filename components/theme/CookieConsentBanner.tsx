'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export const STORE_CONSENT_KEY = 'miordr_store_cookie_consent';

export function hasStoreAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(STORE_CONSENT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.analytics === true;
  } catch {
    return false;
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORE_CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const save = (analytics: boolean) => {
    try {
      localStorage.setItem(
        STORE_CONSENT_KEY,
        JSON.stringify({ necessary: true, analytics, timestamp: new Date().toISOString() }),
      );
      window.dispatchEvent(new CustomEvent('miordr:consent-updated', { detail: { analytics } }));
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-50 rounded-xl bg-neutral-900 text-white border border-neutral-700 p-4 shadow-2xl space-y-3"
    >
      <p className="text-xs text-neutral-200 leading-relaxed">
        We use essential cookies for your cart and checkout, and optional analytics only with your permission. Read our{' '}
        <Link href="/policies/cookie-policy" className="underline text-white font-medium">
          Cookie Policy
        </Link>{' '}
        and{' '}
        <Link href="/policies/privacy-policy" className="underline text-white font-medium">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => save(false)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => save(true)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-neutral-900 hover:bg-neutral-200 cursor-pointer"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
