'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';

export function Footer() {
  const { store } = useStore();
  const { toast } = useToast();
  const [email, setEmail] = useState('');

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast('Thanks for subscribing!', 'success');
    setEmail('');
  };

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-page py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="text-sm font-semibold mb-3">{store.name || 'Miordr Store'}</h3>
          <p className="text-sm text-[var(--color-muted)] leading-relaxed">
            {store.description || 'Thoughtfully curated products delivered directly to your door.'}
          </p>
          {(store.email || store.supportEmail) && (
            <p className="text-xs text-[var(--color-muted)] mt-4">{store.supportEmail || store.email}</p>
          )}
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-[var(--color-muted)]">
            <li><Link href="/products" className="hover:text-[var(--color-fg)]">All products</Link></li>
            <li><Link href="/collections" className="hover:text-[var(--color-fg)]">Collections</Link></li>
            <li><Link href="/categories" className="hover:text-[var(--color-fg)]">Categories</Link></li>
            <li><Link href="/brands" className="hover:text-[var(--color-fg)]">Brands</Link></li>
            <li><Link href="/gift-cards" className="hover:text-[var(--color-fg)]">Gift cards</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider mb-3">Customer Care</h4>
          <ul className="space-y-2 text-sm text-[var(--color-muted)]">
            <li><Link href="/track-order" className="hover:text-[var(--color-fg)]">Track your order</Link></li>
            <li><Link href="/bookings" className="hover:text-[var(--color-fg)]">Book a service</Link></li>
            <li><Link href="/contact" className="hover:text-[var(--color-fg)]">Contact us</Link></li>
            <li><Link href="/policies/shipping-policy" className="hover:text-[var(--color-fg)]">Shipping policy</Link></li>
            <li><Link href="/policies/refund-policy" className="hover:text-[var(--color-fg)]">Returns &amp; refunds</Link></li>
            <li><Link href="/policies/privacy-policy" className="hover:text-[var(--color-fg)]">Privacy policy</Link></li>
            <li><Link href="/policies/terms-and-conditions" className="hover:text-[var(--color-fg)]">Terms &amp; conditions</Link></li>
            <li><Link href="/policies/cookie-policy" className="hover:text-[var(--color-fg)]">Cookie policy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider mb-3">Newsletter</h4>
          <p className="text-sm text-[var(--color-muted)] mb-3">Subscribe for updates, new drops, and exclusive offers.</p>
          <form onSubmit={handleNewsletter} className="space-y-2">
            <div className="flex gap-2">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="input-field flex-1 bg-[var(--color-bg)]"
              />
              <button type="submit" className="btn-primary shrink-0 px-4">
                Join
              </button>
            </div>
            <p className="text-[11px] text-[var(--color-muted)] leading-snug">
              By subscribing, you agree to our{' '}
              <Link href="/policies/privacy-policy" className="underline hover:text-[var(--color-fg)]">
                Privacy Policy
              </Link>
              . Unsubscribe anytime.
            </p>
          </form>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)]">
        <div className="container-page py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
          <span>&copy; {new Date().getFullYear()} {store.name || 'Miordr Store'}. All rights reserved.</span>
          <span>Powered by Miordr</span>
        </div>
      </div>
    </footer>
  );
}
