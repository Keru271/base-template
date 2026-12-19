'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { getProductFilters, getProducts, type Product, type ProductFiltersResponse } from '@/lib/api';
import { ProductCard } from '@/components/theme/ProductCard';

interface CatalogViewProps {
  title: string;
  description?: string;
  initialProducts?: Product[];
  category?: string;
  collection?: string;
  brand?: string;
  searchQuery?: string;
}

export function CatalogView({
  title,
  description,
  initialProducts = [],
  category: initialCategory,
  collection: initialCollection,
  brand: initialBrand,
  searchQuery,
}: CatalogViewProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [filters, setFilters] = useState<ProductFiltersResponse>({});
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [category, setCategory] = useState(initialCategory || '');
  const [collection, setCollection] = useState(initialCollection || '');
  const [brand, setBrand] = useState(initialBrand || '');
  const [sort, setSort] = useState('featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(initialProducts.length);

  useEffect(() => {
    getProductFilters({ category: initialCategory, collection: initialCollection, search: searchQuery }).then(setFilters);
  }, [initialCategory, initialCollection, searchQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProducts({
      category: category || undefined,
      collection: collection || undefined,
      brand: brand || undefined,
      search: searchQuery || undefined,
      sort: sort === 'featured' ? undefined : sort,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      inStock: inStockOnly || undefined,
      page,
      limit: 12,
    })
      .then((res) => {
        if (!cancelled) {
          setProducts(res.products);
          setTotal(res.total ?? res.products.length);
          setTotalPages(res.totalPages ?? 1);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, collection, brand, searchQuery, sort, minPrice, maxPrice, inStockOnly, page]);

  const resetFilters = () => {
    setCategory(initialCategory || '');
    setCollection(initialCollection || '');
    setBrand(initialBrand || '');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('featured');
    setPage(1);
  };

  const hasFilterOptions =
    (filters.categories && filters.categories.length > 0) ||
    (filters.collections && filters.collections.length > 0) ||
    (filters.brands && filters.brands.length > 0);

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 border-b border-[var(--color-border)] pb-6">
        <h1 className="text-3xl sm:text-4xl font-semibold">{title}</h1>
        {description && <p className="mt-2 text-sm text-[var(--color-muted)] max-w-2xl">{description}</p>}
      </div>

      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded border border-[var(--color-border)] px-3.5 py-2 text-sm font-medium hover:border-[var(--color-fg)]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <span className="text-xs text-[var(--color-muted)]">{total} products</span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-xs text-[var(--color-muted)]">Sort by</label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--color-fg)]"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Alphabetical: A–Z</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="mb-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Refine results</h2>
            <button type="button" onClick={resetFilters} className="text-xs text-[var(--color-muted)] hover:underline inline-flex items-center gap-1">
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filters.categories && filters.categories.length > 0 && !initialCategory && (
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="input-field bg-[var(--color-bg)]">
                  <option value="">All categories</option>
                  {filters.categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
            {filters.brands && filters.brands.length > 0 && !initialBrand && (
              <div>
                <label className="block text-xs font-medium mb-1">Brand</label>
                <select value={brand} onChange={(e) => { setBrand(e.target.value); setPage(1); }} className="input-field bg-[var(--color-bg)]">
                  <option value="">All brands</option>
                  {filters.brands.map((b) => (
                    <option key={b.id} value={b.slug}>{b.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Price range</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                  className="input-field bg-[var(--color-bg)]"
                />
                <span className="text-xs text-[var(--color-muted)]">–</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                  className="input-field bg-[var(--color-bg)]"
                />
              </div>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }}
                  className="h-4 w-4 rounded border-[var(--color-border)]"
                />
                In stock only
              </label>
            </div>
          </div>
          {!hasFilterOptions && (
            <p className="mt-2 text-xs text-[var(--color-muted)]">Filter by price or stock availability above.</p>
          )}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3 animate-pulse">
              <div className="aspect-[4/5] rounded-md bg-[var(--color-surface)]" />
              <div className="h-4 w-3/4 rounded bg-[var(--color-surface)]" />
              <div className="h-3 w-1/3 rounded bg-[var(--color-surface)]" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-base font-medium">No products found</p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Try adjusting your filters or search query.</p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-5">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-secondary px-4 py-2 text-xs"
          >
            Previous
          </button>
          <span className="px-4 text-xs text-[var(--color-muted)]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-secondary px-4 py-2 text-xs"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
