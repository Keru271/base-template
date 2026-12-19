import { apiFetch } from './client';
import type { AnalyticsEvent } from './types';

function getSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    let sid = window.sessionStorage.getItem('miordr_sid');
    if (!sid) {
      sid = `sid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem('miordr_sid', sid);
    }
    return sid;
  } catch {
    return 'anonymous';
  }
}

export async function trackEvent(
  eventType: string,
  metadata?: Record<string, unknown>,
  productId?: string
): Promise<void> {
  if (typeof window === 'undefined') return;
  const payload: AnalyticsEvent = {
    eventType,
    sessionId: getSessionId(),
    url: window.location.href,
    path: window.location.pathname,
    referrer: document.referrer || undefined,
    productId,
    metadata,
    timestamp: new Date().toISOString(),
  };
  try {
    await apiFetch('/api/events/collect', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    // Analytics must never interrupt UX
  }
}

export async function trackEventBatch(events: AnalyticsEvent[]): Promise<void> {
  if (typeof window === 'undefined' || events.length === 0) return;
  try {
    await apiFetch('/api/events/batch', {
      method: 'POST',
      body: JSON.stringify({ events }),
    });
  } catch {
    // ignore
  }
}
