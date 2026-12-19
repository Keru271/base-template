'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

export default function WishlistPage() {
  const { items, removeItem, clear } = useWishlist();
  const { addItem } = useCart();
  const { currency } = useStore();

  return (
    <div className="container-page py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold">Wishlist ({items.length})</h1>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="text-xs text-[var(--color-muted)] hover:underline">
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <Heart className="h-10 w-10 mx-auto text-[var(--color-muted)] mb-3" />
          <p className="text-base font-medium">Your wishlist is empty</p>
          <p className="text-sm text-[var(--color-muted)] mt-1 mb-6">Save your favorite products to revisit them later.</p>
          <Link href="/products" className="btn-primary">Explore products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            const p = item.product;
            const title = p?.name || item.name || item.title || 'Product';
            const slug = p?.urlSlug || p?.slug || item.slug || item.urlSlug || item.productId;
            const price = p?.price ?? item.price ?? 0;
            const img = safeImageUrl(p?.imageUrl || p?.image || p?.images || item.image);
            return (
              <div key={item.productId} className="flex flex-col border border-[var(--color-border)] rounded-lg overflow-hidden">
                <Link href={`/products/${slug}`} className="aspect-[4/5] bg-[var(--color-surface)] overflow-hidden">
                  {img && <img src={img} alt={title} className="h-full w-full object-cover" />}
                </Link>
                <div className="p-3.5 flex flex-col gap-2 flex-1">
                  <Link href={`/products/${slug}`} className="text-sm font-medium line-clamp-1 hover:underline">{title}</Link>
                  <p className="text-sm text-[var(--color-muted)]">{formatMoney(price, currency)}</p>
                  <div className="mt-auto flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => addItem(item.productId, 1, null, true)}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="rounded border border-[var(--color-border)] p-2 hover:text-[var(--color-danger)]"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
