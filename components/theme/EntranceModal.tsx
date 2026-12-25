'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const THEME_ACCENTS: Record<string, { bg: string; softBg: string; softText: string }> = {
  indigo: { bg: '#4f46e5', softBg: '#eef2ff', softText: '#4f46e5' },
  emerald: { bg: '#059669', softBg: '#ecfdf5', softText: '#059669' },
  amber: { bg: '#d97706', softBg: '#fffbeb', softText: '#d97706' },
  rose: { bg: '#e11d48', softBg: '#fff1f2', softText: '#e11d48' },
  dark: { bg: '#0f172a', softBg: '#f1f5f9', softText: '#0f172a' },
  slate: { bg: '#0f172a', softBg: '#f1f5f9', softText: '#0f172a' },
};

export function EntranceModal() {
  const { themeData } = useStore();
  const notif = themeData.theme?.notificationBanner;
  const [open, setOpen] = useState(false);

  const notifType = String(notif?.type || 'MODAL').toUpperCase();
  const shouldShow =
    Boolean(notif?.enabled) && (notifType === 'MODAL' || notifType === 'BOTH');

  const storageKey = `miordr_entrance_modal_dismissed:${themeData.store?.id || themeData.store?.slug || 'default'}:${notif?.title || ''}:${notif?.message || ''}`;

  useEffect(() => {
    if (!shouldShow) {
      setOpen(false);
      return;
    }
    try {
      if (sessionStorage.getItem(storageKey) === '1') {
        return;
      }
    } catch {
      // ignore storage errors
    }
    setOpen(true);
  }, [shouldShow, storageKey]);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open || !shouldShow) return null;

  const palette =
    THEME_ACCENTS[String(notif?.theme || 'indigo').toLowerCase()] || THEME_ACCENTS.indigo;

  const title = notif?.title || 'Exclusive Offer for You';
  const message =
    notif?.message ||
    'Welcome to our store! Discover our curated collections and enjoy a great shopping experience today.';
  const buttonText = notif?.buttonText;
  const buttonLink = notif?.buttonLink || '/products';
  const isExternal = /^https?:\/\//i.test(buttonLink);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entrance-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[var(--color-bg)] text-[var(--color-fg)] border border-[var(--color-border)] shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full" style={{ backgroundColor: palette.bg }} />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-full text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:bg-black/5 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-7 text-center space-y-4">
          {notif?.badge && (
            <div
              className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
              style={{ backgroundColor: palette.softBg, color: palette.softText }}
            >
              {notif.badge}
            </div>
          )}

          <h2
            id="entrance-modal-title"
            className="text-xl font-bold tracking-tight leading-snug"
          >
            {title}
          </h2>

          <p className="text-sm text-[var(--color-muted)] leading-relaxed">
            {message}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            {buttonText &&
              (isExternal ? (
                <a
                  href={buttonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: palette.bg }}
                >
                  {buttonText}
                </a>
              ) : (
                <Link
                  href={buttonLink}
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: palette.bg }}
                >
                  {buttonText}
                </Link>
              ))}

            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl border border-[var(--color-border)] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:bg-black/5 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
