'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, ShoppingBag, User, Heart, Menu, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { getMenuByHandle, type MenuItem } from '@/lib/api';
import { PredictiveSearchModal } from './PredictiveSearchModal';

const DEFAULT_NAV: MenuItem[] = [
  { label: 'Shop', href: '/products' },
  { label: 'Collections', href: '/collections' },
  { label: 'Categories', href: '/categories' },
  { label: 'Blog', href: '/blog' },
  { label: 'Track Order', href: '/track-order' },
  { label: 'Contact', href: '/contact' },
];

export function Header() {
  const { store } = useStore();
  const { cart, openDrawer } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { customer } = useAuth();

  const [navItems, setNavItems] = useState<MenuItem[]>(DEFAULT_NAV);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    getMenuByHandle('main-menu').then((items) => {
      if (items && items.length > 0) setNavItems(items);
    });
  }, []);

  const logoSrc = store.logo || store.logoUrl;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-sm">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          {/* Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[var(--color-fg)] hover:opacity-70"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" className="flex items-center gap-2 shrink-0">
              {logoSrc ? (
                <img src={logoSrc} alt={store.name} className="h-8 w-auto object-contain" />
              ) : (
                <span className="text-lg font-semibold tracking-tight text-[var(--color-fg)]">
                  {store.name || 'Miordr Store'}
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            {navItems.map((item, idx) => {
              const label = item.label || item.title || item.name || 'Link';
              const href = item.href || item.url || '#';
              return (
                <Link
                  key={`${label}-${idx}`}
                  href={href}
                  className="text-sm font-medium text-[var(--color-fg)]/80 hover:text-[var(--color-fg)] transition-colors"
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search store"
              className="p-2 text-[var(--color-fg)] hover:opacity-70 transition-opacity"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href={customer ? '/account' : '/auth/login'}
              aria-label="Account"
              className="p-2 text-[var(--color-fg)] hover:opacity-70 transition-opacity"
            >
              <User className="h-5 w-5" />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-[var(--color-fg)] hover:opacity-70 transition-opacity hidden sm:inline-flex"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-semibold text-[var(--color-primary-fg)]">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open cart"
              className="relative p-2 text-[var(--color-fg)] hover:opacity-70 transition-opacity"
            >
              <ShoppingBag className="h-5 w-5" />
              {cart.itemCount > 0 && (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-semibold text-[var(--color-primary-fg)]">
                  {cart.itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[var(--color-bg)] p-6 shadow-xl flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <span className="text-base font-semibold">{store.name || 'Menu'}</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-4 flex-1">
              {navItems.map((item, idx) => (
                <Link
                  key={`mob-${idx}`}
                  href={item.href || item.url || '#'}
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium py-1 border-b border-[var(--color-border)]/60"
                >
                  {item.label || item.title || item.name}
                </Link>
              ))}
              <Link href="/wishlist" onClick={() => setMobileOpen(false)} className="text-sm text-[var(--color-muted)] pt-2">
                Wishlist ({wishlistItems.length})
              </Link>
              <Link href="/gift-cards" onClick={() => setMobileOpen(false)} className="text-sm text-[var(--color-muted)]">
                Gift Cards
              </Link>
              <Link href="/bookings" onClick={() => setMobileOpen(false)} className="text-sm text-[var(--color-muted)]">
                Service Bookings
              </Link>
              <Link href={customer ? '/account' : '/auth/login'} onClick={() => setMobileOpen(false)} className="text-sm text-[var(--color-muted)]">
                {customer ? 'My Account' : 'Sign in / Register'}
              </Link>
            </nav>
          </div>
        </div>
      )}

      <PredictiveSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
