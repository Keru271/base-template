'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export function AnnouncementBar() {
  const { themeData } = useStore();
  const bar =
    themeData.theme?.announcementBar ||
    (themeData.theme as any)?.notificationBanner ||
    (themeData.store as any)?.notificationBanner;
  if (bar && bar.enabled === false) return null;

  const text = bar?.text || 'Free shipping on qualifying orders · Easy 30-day returns';
  const href = bar?.link;
  const bg = bar?.bgColor || 'var(--color-primary)';
  const fg = bar?.textColor || 'var(--color-primary-fg)';

  const inner = (
    <span className="text-xs font-medium tracking-wide">{text}</span>
  );

  return (
    <div style={{ backgroundColor: bg, color: fg }} className="w-full py-2 px-4 text-center">
      {href ? (
        <Link href={href} className="hover:underline">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}
