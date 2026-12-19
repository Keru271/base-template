'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X, ArrowRight } from 'lucide-react';
import { getSearchSuggestions, type SearchSuggestion } from '@/lib/api';
import { useDebounce } from '@/hooks/useDebounce';
import { useStore } from '@/context/StoreContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

export function PredictiveSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { currency } = useStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query, 220);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!debounced.trim()) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getSearchSuggestions(debounced)
      .then((res) => {
        if (!cancelled) setSuggestions(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col animate-fade-in">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full bg-[var(--color-bg)] border-b border-[var(--color-border)] shadow-lg">
        <div className="container-page py-5">
          <form onSubmit={handleSubmit} className="flex items-center gap-3">
            <Search className="h-5 w-5 text-[var(--color-muted)] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, collections, brands..."
              className="flex-1 bg-transparent text-base outline-none placeholder:text-[var(--color-muted)]"
            />
            <button type="button" onClick={onClose} aria-label="Close search" className="p-1 text-[var(--color-muted)] hover:text-[var(--color-fg)]">
              <X className="h-5 w-5" />
            </button>
          </form>

          {query.trim() && (
            <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
              {loading && <p className="text-sm text-[var(--color-muted)]">Searching...</p>}
              {!loading && suggestions.length === 0 && (
                <p className="text-sm text-[var(--color-muted)]">
                  No instant matches for &ldquo;{query}&rdquo;. Press Enter to search the full catalog.
                </p>
              )}
              {!loading && suggestions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {suggestions.slice(0, 8).map((s, idx) => {
                    const title = s.title || s.name || 'Item';
                    const slug = s.urlSlug || s.slug || s.id || '';
                    const href =
                      s.type === 'category'
                        ? `/categories/${slug}`
                        : s.type === 'collection'
                        ? `/collections/${slug}`
                        : `/products/${slug}`;
                    return (
                      <Link
                        key={`${slug}-${idx}`}
                        href={href}
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-md p-2 hover:bg-[var(--color-surface)] transition-colors"
                      >
                        {s.image ? (
                          <img
                            src={safeImageUrl(s.image)}
                            alt={title}
                            className="h-12 w-12 rounded object-cover bg-[var(--color-surface)] shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded bg-[var(--color-surface)] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{title}</p>
                          {s.price !== undefined && (
                            <p className="text-xs text-[var(--color-muted)]">{formatMoney(s.price, currency)}</p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
              >
                View all results for &ldquo;{query}&rdquo;
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
