export function formatMoney(
  amount: number | string | null | undefined,
  currency: string = 'USD',
  locale?: string
): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return `${currency} 0.00`;
  const resolvedLocale =
    locale || (currency === 'INR' ? 'en-IN' : currency === 'EUR' ? 'en-IE' : 'en-US');
  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function safeImageUrl(url?: string | string[] | null, fallback = ''): string {
  if (!url) return fallback;
  if (Array.isArray(url)) return url[0] || fallback;
  if (typeof url === 'string') {
    const trimmed = url.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed) && parsed.length > 0) return String(parsed[0]);
      } catch {
        return fallback;
      }
    }
    return trimmed || fallback;
  }
  return fallback;
}

export function parseImageList(images?: string | string[] | null): string[] {
  if (!images) return [];
  if (Array.isArray(images)) return images.filter(Boolean).map(String);
  if (typeof images === 'string') {
    const trimmed = images.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch {
        return [];
      }
    }
    return trimmed ? [trimmed] : [];
  }
  return [];
}
