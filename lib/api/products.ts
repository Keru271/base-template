import { apiFetch, buildQuery } from './client';
import type {
  Product,
  ProductFiltersResponse,
  ProductListResponse,
  ProductReview,
  SearchSuggestion,
} from './types';

export interface ProductQueryParams {
  search?: string;
  q?: string;
  category?: string;
  collection?: string;
  brand?: string;
  tag?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  availability?: 'in_stock' | 'out_of_stock';
  sort?: string;
  page?: number;
  limit?: number;
}

export async function getProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
  try {
    const qs = buildQuery(params as Record<string, string | number | boolean | undefined>);
    const res = await apiFetch<ProductListResponse | Product[]>(`/api/storefront/products${qs}`);
    if (Array.isArray(res)) {
      return { products: res, total: res.length, page: 1, limit: res.length, totalPages: 1 };
    }
    const products = res.products || res.items || [];
    const total = res.total ?? res.pagination?.total ?? products.length;
    const limit = res.limit ?? res.pagination?.limit ?? (products.length || 12);
    const page = res.page ?? res.pagination?.page ?? 1;
    const totalPages = res.totalPages ?? res.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));
    return { products, total, page, limit, totalPages };
  } catch {
    return { products: [], total: 0, page: 1, limit: 12, totalPages: 1 };
  }
}

export async function getProductBySlug(idOrSlug: string): Promise<Product | null> {
  try {
    const res = await apiFetch<Product | { product?: Product }>(`/api/storefront/products/${encodeURIComponent(idOrSlug)}`);
    if (res && typeof res === 'object' && 'product' in res && res.product) return res.product;
    return res as Product;
  } catch {
    return null;
  }
}

export async function getProductFilters(params?: {
  category?: string;
  collection?: string;
  search?: string;
}): Promise<ProductFiltersResponse> {
  try {
    const qs = buildQuery(params);
    return await apiFetch<ProductFiltersResponse>(`/api/storefront/products/filters${qs}`);
  } catch {
    return {};
  }
}

export async function getSearchSuggestions(q: string): Promise<SearchSuggestion[]> {
  if (!q.trim()) return [];
  try {
    const res = await apiFetch<SearchSuggestion[] | { suggestions?: SearchSuggestion[]; products?: SearchSuggestion[] }>(
      `/api/storefront/products/suggestions${buildQuery({ q })}`
    );
    if (Array.isArray(res)) return res;
    return res.suggestions || res.products || [];
  } catch {
    return [];
  }
}

export async function getProductStock(idOrSlug: string): Promise<{
  inStock: boolean;
  quantity?: number;
  variants?: Array<{ id: string; stock: number }>;
}> {
  try {
    return await apiFetch(`/api/storefront/products/${encodeURIComponent(idOrSlug)}/stock`);
  } catch {
    return { inStock: true };
  }
}

export async function getProductReviews(idOrSlug: string): Promise<{
  reviews: ProductReview[];
  averageRating?: number;
  total?: number;
}> {
  try {
    const res = await apiFetch<ProductReview[] | { reviews?: ProductReview[]; averageRating?: number; total?: number }>(
      `/api/storefront/products/${encodeURIComponent(idOrSlug)}/reviews`
    );
    if (Array.isArray(res)) {
      return { reviews: res, total: res.length };
    }
    return {
      reviews: res.reviews || [],
      averageRating: res.averageRating,
      total: res.total ?? res.reviews?.length ?? 0,
    };
  } catch {
    return { reviews: [], total: 0 };
  }
}

export async function createProductReview(
  productId: string,
  payload: { rating: number; title?: string; comment: string; authorName?: string; authorEmail?: string }
): Promise<{ review?: ProductReview; message?: string }> {
  return apiFetch(`/api/storefront/products/${encodeURIComponent(productId)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateProductReview(
  productId: string,
  reviewId: string,
  payload: { rating?: number; title?: string; comment?: string }
): Promise<{ review?: ProductReview }> {
  return apiFetch(
    `/api/storefront/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`,
    { method: 'PUT', body: JSON.stringify(payload) }
  );
}

export async function deleteProductReview(productId: string, reviewId: string): Promise<{ success?: boolean }> {
  return apiFetch(
    `/api/storefront/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`,
    { method: 'DELETE' }
  );
}

export async function upvoteReviewHelpful(productId: string, reviewId: string): Promise<{ helpfulCount?: number }> {
  return apiFetch(
    `/api/storefront/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}/helpful`,
    { method: 'POST' }
  );
}

export async function askAiShoppingAssistant(payload: {
  query: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  currency?: string;
  limit?: number;
}): Promise<{
  reply?: string;
  text?: string;
  message?: string;
  products?: Product[];
  suggestedPrompts?: string[];
  model?: string;
  source?: string;
  code?: string;
  creditsRemaining?: number;
}> {
  return apiFetch('/api/storefront/products/ai-shopping-assistant', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
