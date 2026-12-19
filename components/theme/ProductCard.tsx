'use client';

import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();
  const { currency } = useStore();

  const title = product.name || product.title || 'Untitled Product';
  const slug = product.urlSlug || product.slug || product.id;
  const img = safeImageUrl(product.imageUrl || product.image || product.thumbnail || product.images);
  const compareAt = product.compareAtPrice ?? product.originalPrice;
  const onSale = compareAt && compareAt > product.price;
  const outOfStock = product.inStock === false || (typeof product.inventory === 'number' && product.inventory <= 0);
  const saved = isWishlisted(product.id);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-[var(--color-surface)]">
        <Link href={`/products/${slug}`} className="block h-full w-full">
          {img ? (
            <img
              src={img}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--color-muted)]">
              No image
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {outOfStock && (
            <span className="rounded bg-[var(--color-fg)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-bg)]">
              Sold out
            </span>
          )}
          {!outOfStock && onSale && (
            <span className="rounded bg-[var(--color-danger)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleItem(product.id)}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-bg)]/90 shadow-sm hover:bg-[var(--color-bg)] transition"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-[var(--color-danger)] text-[var(--color-danger)]' : 'text-[var(--color-fg)]'}`} />
        </button>

        {/* Quick Add */}
        {!outOfStock && (
          <button
            type="button"
            onClick={() => addItem(product.id, 1, product.variants?.[0]?.id ?? null, true)}
            className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded bg-[var(--color-bg)]/95 py-2.5 text-xs font-medium text-[var(--color-fg)] shadow-sm opacity-0 translate-y-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-fg)]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick add
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1">
        <Link href={`/products/${slug}`} className="text-sm font-medium text-[var(--color-fg)] hover:underline line-clamp-1">
          {title}
        </Link>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{formatMoney(product.price, currency)}</span>
          {onSale && (
            <span className="text-xs text-[var(--color-muted)] line-through">
              {formatMoney(compareAt, currency)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
