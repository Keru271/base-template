'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { getAutomaticDiscounts, validateDiscount, type Discount } from '@/lib/api';
import { formatMoney, safeImageUrl } from '@/lib/currency';

export default function CartPage() {
  const { cart, loading, updateItem, removeItem, clear } = useCart();
  const { currency } = useStore();
  const { toast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [appliedCode, setAppliedCode] = useState<string>('');
  const [autoDiscounts, setAutoDiscounts] = useState<Discount[]>([]);

  useEffect(() => {
    getAutomaticDiscounts().then(setAutoDiscounts);
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      const res = await validateDiscount({
        code: couponInput.trim().toUpperCase(),
        subtotal: cart.subtotal,
        cartToken: cart.cartToken,
      });
      if (res.valid) {
        setAppliedCode(couponInput.trim().toUpperCase());
        setAppliedDiscount(Number(res.discountAmount ?? res.discount?.discountAmount ?? 0));
        toast('Coupon applied!', 'success');
      } else {
        toast(res.message || 'Invalid coupon code', 'error');
      }
    } catch {
      toast('Could not validate coupon', 'error');
    }
  };

  const grandTotal = Math.max(0, cart.subtotal - appliedDiscount);

  return (
    <div className="container-page py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold">Your Cart ({cart.itemCount})</h1>
        {cart.items.length > 0 && (
          <button type="button" onClick={clear} className="text-xs text-[var(--color-muted)] hover:underline">
            Clear cart
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="py-20 text-center">
          <ShoppingBag className="h-10 w-10 mx-auto text-[var(--color-muted)] mb-3" />
          <p className="text-base font-medium">Your cart is empty</p>
          <p className="text-sm text-[var(--color-muted)] mt-1 mb-6">Add items to get started.</p>
          <Link href="/products" className="btn-primary">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {cart.items.map((item) => {
              const name = item.name || item.title || 'Product';
              const img = safeImageUrl(item.image);
              return (
                <div key={item.id} className="flex gap-5 py-6">
                  <Link href={item.slug ? `/products/${item.slug}` : '#'} className="h-24 w-24 shrink-0 rounded-md overflow-hidden bg-[var(--color-surface)]">
                    {img && <img src={img} alt={name} className="h-full w-full object-cover" />}
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link href={item.slug ? `/products/${item.slug}` : '#'} className="text-sm font-semibold hover:underline">
                          {name}
                        </Link>
                        {item.variantTitle && <p className="text-xs text-[var(--color-muted)] mt-0.5">{item.variantTitle}</p>}
                        <p className="text-xs text-[var(--color-muted)] mt-1">{formatMoney(item.price, currency)} each</p>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatMoney(item.lineTotal ?? item.price * item.quantity, currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="inline-flex items-center rounded border border-[var(--color-border)]">
                        <button
                          type="button"
                          disabled={loading || item.quantity <= 1}
                          onClick={() => updateItem(item.id, item.quantity - 1, item.productId)}
                          className="px-2.5 py-1.5 hover:bg-[var(--color-surface)] disabled:opacity-40"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3.5 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => updateItem(item.id, item.quantity + 1, item.productId)}
                          className="px-2.5 py-1.5 hover:bg-[var(--color-surface)] disabled:opacity-40"
                          aria-label="Increase"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => removeItem(item.id, item.productId)}
                        className="text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/50 p-6 h-fit space-y-5">
            <h2 className="text-base font-semibold">Order summary</h2>

            {autoDiscounts.length > 0 && (
              <div className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs space-y-1">
                <p className="font-semibold flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Automatic offers</p>
                {autoDiscounts.map((d, i) => (
                  <p key={i} className="text-[var(--color-muted)]">{d.title || d.description || d.code}</p>
                ))}
              </div>
            )}

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="input-field bg-[var(--color-bg)]"
              />
              <button type="submit" className="btn-secondary shrink-0 px-4 py-2 text-xs">
                Apply
              </button>
            </form>

            <div className="space-y-2 text-sm border-t border-[var(--color-border)] pt-4">
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Subtotal</span>
                <span>{formatMoney(cart.subtotal, currency)}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-[var(--color-success)]">
                  <span>Discount ({appliedCode})</span>
                  <span>−{formatMoney(appliedDiscount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[var(--color-muted)]">
                <span>Shipping &amp; taxes</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[var(--color-border)]">
                <span>Estimated total</span>
                <span>{formatMoney(grandTotal, currency)}</span>
              </div>
            </div>

            <Link
              href={appliedCode ? `/checkout?coupon=${encodeURIComponent(appliedCode)}` : '/checkout'}
              className="btn-primary w-full py-3"
            >
              Proceed to checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
