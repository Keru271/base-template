'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export function AnnouncementBar() {
  const { themeData } = useStore();
  const notif = (themeData.theme as any)?.notificationBanner;
  const bar = themeData.theme?.announcementBar;

  const isEnabled = notif?.enabled || (bar && bar.enabled !== false && Boolean(bar.text));
  if (!isEnabled) return null;

  const themeColors: Record<string, { bg: string; fg: string }> = {
    indigo: { bg: '#4f46e5', fg: '#ffffff' },
    emerald: { bg: '#059669', fg: '#ffffff' },
    amber: { bg: '#d97706', fg: '#ffffff' },
    rose: { bg: '#e11d48', fg: '#ffffff' },
    slate: { bg: '#0f172a', fg: '#ffffff' },
  };
  const palette = notif?.theme ? themeColors[String(notif.theme).toLowerCase()] : undefined;

  const text =
    (notif?.enabled ? [notif.title, notif.message].filter(Boolean).join(' — ') : '') ||
    bar?.text ||
    '';
  if (!text) return null;

  const href = notif?.buttonLink || bar?.link;
  const buttonText = notif?.buttonText;
  const bg = bar?.bgColor || palette?.bg || 'var(--color-primary)';
  const fg = bar?.textColor || palette?.fg || 'var(--color-primary-fg)';

  const inner = (
    <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide flex-wrap justify-center">
      {notif?.enabled && notif?.badge && (
        <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
          {notif.badge}
        </span>
      )}
      <span>{text}</span>
      {href && buttonText && (
        <span className="underline font-semibold ml-1">{buttonText}</span>
      )}
    </span>
  );

  return (
    <div style={{ backgroundColor: bg, color: fg }} className="w-full py-2 px-4 text-center">
      {href ? (
        <Link href={href} className="hover:opacity-90 transition-opacity">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}
