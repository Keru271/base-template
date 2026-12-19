# Miordr Base Template (`miordr-base-template`)

> The canonical Shopify-Dawn-inspired Next.js 16 storefront starter for Miordr / OmniStore.
> Stack: **Next.js 16** · **React 19** · **TypeScript 5** · **Tailwind CSS v4** · **Lucide Icons**

## Architecture

Like Shopify's **Dawn** reference theme, `miordr-base-template` separates core commerce plumbing from merchant-customizable presentation:

### Sacred Layer (Core Commerce Plumbing)
- `app/` — All App Router pages (SSR + Client Components)
- `lib/api/` — Typed Storefront Backend API client covering **all 14 modules**
- `lib/sections/` — Dynamic CMS Section Resolver
- `context/` — Cart (with slide-over drawer), Wishlist, Customer Auth, Menu, Toast
- `hooks/` — Shared React hooks (`useCart`, `useWishlist`, `useAuth`, `useMenu`, `useToast`, `useDebounce`)
- `proxy.ts` — Multi-tenant store resolver middleware (Next.js 16)

### Editable Layer (Theme & Sections)
- `components/theme/` — Header, Footer, AnnouncementBar, CartDrawer, PredictiveSearchModal, ProductCard
- `components/sections/` — 12 CMS-driven section blocks (HeroBanner, CollectionGrid, CategoryGrid, ProductGrid, FeatureCards, RichText, BrandStrip, TestimonialCarousel, VideoHero, BlogTeaser, NewsletterSignup, CustomFormSection)

## Complete Storefront API Integration (`lib/api/`)

| Module | File | Storefront Backend Prefix |
|---|---|---|
| Theme & Store Info | `lib/api/theme.ts` | `/api/storefront/theme` |
| Products, Filters, Suggestions, Stock, Reviews, AI | `lib/api/products.ts` | `/api/storefront/products` |
| Catalog, Categories, Collections, Brands, Menus, Pages, Policies, Blog | `lib/api/catalog.ts` | `/api/storefront/catalog` |
| Cart | `lib/api/cart.ts` | `/api/storefront/cart` |
| Wishlist | `lib/api/wishlist.ts` | `/api/storefront/wishlist` |
| Discounts & Coupons | `lib/api/discounts.ts` | `/api/storefront/discounts` |
| Gift Cards | `lib/api/gift-cards.ts` | `/api/storefront/gift-cards` |
| Shipping, Quotes & Tracking | `lib/api/shipping.ts` | `/api/storefront/shipping` |
| Product Notifications (Back in Stock) | `lib/api/notifications.ts` | `/api/storefront/product-notifications` |
| Service Bookings | `lib/api/bookings.ts` | `/api/storefront/bookings` |
| Checkout (Standard + Razorpay + PayPal + COD) | `lib/api/checkout.ts` | `/api/storefront/checkout` |
| Unified Checkout Sessions v1 | `lib/api/checkout-sessions.ts` | `/api/v1/storefront` |
| Customer Auth, Profile, Addresses & Orders | `lib/api/customer.ts` | `/api/storefront/customer` |
| Analytics & Event Ingestion | `lib/api/events.ts` | `/api/events` |

## Getting Started

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL, NEXT_PUBLIC_STORE_ID / NEXT_PUBLIC_STORE_SLUG
npm install
npm run dev
```

Runs on `http://localhost:3003`.
