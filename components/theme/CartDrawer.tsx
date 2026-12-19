'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2, X, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney, safeImageUrl } from '@/lib/currency';

export function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, updateItem, removeItem, loading } = useCart();
  const { currency } = useStore();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40 animate-fade-in" onClick={closeDrawer} />
      <aside
        aria-label="Shopping cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--color-bg)] shadow-2xl animate-slide-in-right"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
          <h2 className="text-base font-semibold">Your cart ({cart.itemCount})</h2>
          <button type="button" onClick={closeDrawer} aria-label="Close cart" className="p-1 hover:opacity-70">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[var(--color-muted)] mb-3" />
              <p className="text-sm font-medium mb-1">Your cart is empty</p>
              <p className="text-xs text-[var(--color-muted)] mb-5">Discover products and add them to your cart.</p>
              <Link href="/products" onClick={closeDrawer} className="btn-primary text-sm">
                Continue shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {cart.items.map((item) => {
                const name = item.name || item.title || 'Product';
                const img = safeImageUrl(item.image);
                return (
                  <li key={item.id} className="flex gap-4 py-4">
                    <Link href={item.slug ? `/products/${item.slug}` : '#'} onClick={closeDrawer} className="shrink-0">
                      {img ? (
                        <img src={img} alt={name} className="h-20 w-20 rounded-md object-cover bg-[var(--color-surface)]" />
                      ) : (
                        <div className="h-20 w-20 rounded-md bg-[var(--color-surface)]" />
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={item.slug ? `/products/${item.slug}` : '#'}
                            onClick={closeDrawer}
                            className="text-sm font-medium line-clamp-2 hover:underline"
                          >
                            {name}
                          </Link>
                          {item.variantTitle && (
                            <p className="text-xs text-[var(--color-muted)] mt-0.5">{item.variantTitle}</p>
                          )}
                        </div>
                        <span className="text-sm font-medium shrink-0">
                          {formatMoney(item.lineTotal ?? item.price * item.quantity, currency)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded border border-[var(--color-border)]">
                          <button
                            type="button"
                            disabled={loading || item.quantity <= 1}
                            onClick={() => updateItem(item.id, item.quantity - 1, item.productId)}
                            className="px-2 py-1 hover:bg-[var(--color-surface)] disabled:opacity-40"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-3 text-xs font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => updateItem(item.id, item.quantity + 1, item.productId)}
                            className="px-2 py-1 hover:bg-[var(--color-surface)] disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => removeItem(item.id, item.productId)}
                          className="text-[var(--color-muted)] hover:text-[var(--color-danger)] p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-[var(--color-border)] px-6 py-5 space-y-3 bg-[var(--color-surface)]/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-muted)]">Subtotal</span>
              <span className="font-semibold">{formatMoney(cart.subtotal, currency)}</span>
            </div>
            <p className="text-xs text-[var(--color-muted)]">Taxes, discounts, and shipping calculated at checkout.</p>
            <div className="flex flex-col gap-2 pt-1">
              <Link href="/checkout" onClick={closeDrawer} className="btn-primary w-full">
                Checkout
              </Link>
              <Link href="/cart" onClick={closeDrawer} className="btn-secondary w-full">
                View full cart
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
