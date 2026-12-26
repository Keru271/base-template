/* ============================================================
 * Miordr Base Template — Unified Storefront API Types
 * Covers all 14 modules exposed by storefront-backend.
 * ============================================================ */

export interface StoreInfo {
  id?: string;
  name: string;
  slug?: string;
  domain?: string;
  description?: string;
  logo?: string;
  logoUrl?: string;
  favicon?: string;
  currency?: string;
  email?: string;
  supportEmail?: string;
  phone?: string;
  address?: string;
  socialLinks?: Record<string, string>;
  maintenanceMode?: boolean;
  storefrontAiEnabled?: boolean;
}

export interface ThemeSection {
  id?: string;
  type: string;
  props?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  blocks?: Array<{ type: string; props?: Record<string, unknown>; settings?: Record<string, unknown> }>;
  hidden?: boolean;
}

export interface StorefrontThemeResponse {
  store?: StoreInfo;
  theme?: {
    slug?: string;
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
    textColor?: string;
    headingFont?: string;
    bodyFont?: string;
    announcementBar?: {
      enabled?: boolean;
      text?: string;
      link?: string;
      bgColor?: string;
      textColor?: string;
    };
    notificationBanner?: {
      enabled?: boolean;
      type?: 'BANNER' | 'MODAL' | 'BOTH' | string;
      title?: string;
      message?: string;
      buttonText?: string;
      buttonLink?: string;
      badge?: string;
      theme?: string;
    };
    header?: Record<string, unknown>;
    footer?: Record<string, unknown>;
  };
  sections?: ThemeSection[];
  homeSections?: ThemeSection[];
  menus?: Record<string, MenuItem[]>;
  maintenanceMode?: boolean;
  currency?: string;
}

export interface ProductVariant {
  id: string;
  title?: string;
  name?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number;
  inventory?: number;
  stockQuantity?: number;
  options?: Record<string, string>;
  image?: string;
  imageUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  title?: string;
  slug?: string;
  urlSlug?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  originalPrice?: number;
  currency?: string;
  images?: string[] | string;
  image?: string;
  imageUrl?: string;
  thumbnail?: string;
  category?: { id?: string; name?: string; slug?: string } | string;
  collection?: { id?: string; name?: string; slug?: string } | string;
  brand?: { id?: string; name?: string; slug?: string } | string;
  tags?: string[] | string;
  sku?: string;
  inventory?: number;
  stockQuantity?: number;
  inStock?: boolean;
  status?: string;
  variants?: ProductVariant[];
  options?: Array<{ name: string; values: string[] }>;
  rating?: number;
  reviewCount?: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
}

export interface ProductListResponse {
  products: Product[];
  items?: Product[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductFiltersResponse {
  categories?: Array<{ id: string; name: string; slug: string; count?: number }>;
  collections?: Array<{ id: string; name: string; slug: string; count?: number }>;
  brands?: Array<{ id: string; name: string; slug: string; count?: number }>;
  priceRange?: { min: number; max: number };
  tags?: string[];
  attributes?: Record<string, string[]>;
}

export interface SearchSuggestion {
  id?: string;
  type?: 'product' | 'category' | 'collection' | 'query';
  title?: string;
  name?: string;
  slug?: string;
  urlSlug?: string;
  price?: number;
  image?: string;
}

export interface ProductReview {
  id: string;
  productId?: string;
  authorName?: string;
  customerName?: string;
  rating: number;
  title?: string;
  comment?: string;
  body?: string;
  helpfulCount?: number;
  verifiedPurchase?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  productCount?: number;
}

export interface Collection {
  id: string;
  name: string;
  title?: string;
  slug: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  productCount?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  image?: string;
  productCount?: number;
}

export interface MenuItem {
  id?: string;
  label?: string;
  title?: string;
  name?: string;
  url?: string;
  href?: string;
  handle?: string;
  target?: string;
  children?: MenuItem[];
  items?: MenuItem[];
}

export interface Menu {
  id?: string;
  handle: string;
  title?: string;
  name?: string;
  items: MenuItem[];
}

export interface CmsPage {
  id?: string;
  title: string;
  slug: string;
  content?: string;
  body?: string;
  html?: string;
  sections?: ThemeSection[];
  sectionsJson?: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  body?: string;
  coverImage?: string;
  image?: string;
  author?: string;
  tags?: string[] | string;
  publishedAt?: string;
  createdAt?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string | null;
  name?: string;
  title?: string;
  slug?: string;
  image?: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  variantTitle?: string;
  maxQuantity?: number;
  lineTotal?: number;
}

export interface Cart {
  cartToken?: string;
  id?: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  shipping?: number;
  tax?: number;
  total: number;
  itemCount: number;
  currency?: string;
  couponCode?: string | null;
}

export interface WishlistItem {
  id?: string;
  productId: string;
  variantId?: string | null;
  name?: string;
  title?: string;
  slug?: string;
  urlSlug?: string;
  price?: number;
  image?: string;
  inStock?: boolean;
  product?: Product;
}

export interface Discount {
  id?: string;
  code: string;
  title?: string;
  description?: string;
  type?: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING' | string;
  value?: number;
  minOrderAmount?: number;
  discountAmount?: number;
  automatic?: boolean;
}

export interface GiftCardResult {
  valid?: boolean;
  code: string;
  balance?: number;
  initialBalance?: number;
  appliedAmount?: number;
  currency?: string;
  status?: string;
  expiresAt?: string;
  message?: string;
}

export interface ShippingServiceabilityResponse {
  serviceable: boolean;
  codAvailable?: boolean;
  estimatedDays?: string | number;
  courierName?: string;
  message?: string;
}

export interface ShippingRateQuote {
  id?: string;
  carrier?: string;
  courierName?: string;
  serviceName?: string;
  name?: string;
  rate: number;
  estimatedDays?: string | number;
  codAvailable?: boolean;
}

export interface ShipmentTracking {
  awb: string;
  carrier?: string;
  status?: string;
  currentLocation?: string;
  estimatedDelivery?: string;
  events?: Array<{
    status: string;
    location?: string;
    timestamp?: string;
    description?: string;
  }>;
}

export interface CustomerAddress {
  id?: string;
  label?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface CustomerProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
  walletBalance?: number;
  createdAt?: string;
}

export interface CustomerOrderItem {
  id?: string;
  productId?: string;
  name?: string;
  title?: string;
  variantTitle?: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  tax?: number;
  total: number;
  currency?: string;
  trackingNumber?: string;
  awb?: string;
  items?: CustomerOrderItem[];
  shippingAddress?: CustomerAddress;
  createdAt?: string;
}

export interface PaymentMethod {
  id: string;
  code?: string;
  name: string;
  type?: string;
  description?: string;
  enabled?: boolean;
  publicKey?: string;
  config?: Record<string, unknown>;
}

export interface ServiceBooking {
  id: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  scheduledAt: string;
  durationMin: number;
  status: string;
  createdAt?: string;
}

export interface AnalyticsEvent {
  eventType: string;
  sessionId?: string;
  customerId?: string;
  url?: string;
  path?: string;
  referrer?: string;
  productId?: string;
  metadata?: Record<string, unknown>;
  timestamp?: string;
}
