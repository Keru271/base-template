import type { MetadataRoute } from 'next';
import { getBlogPosts, getCategories, getCollections, getProducts } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com';
  const [products, collections, categories, posts] = await Promise.all([
    getProducts({ limit: 100 }),
    getCollections(),
    getCategories(),
    getBlogPosts(),
  ]);

  const staticRoutes = ['', '/products', '/collections', '/categories', '/brands', '/blog', '/contact', '/track-order', '/gift-cards', '/bookings'].map(
    (route) => ({ url: `${base}${route}`, lastModified: new Date() })
  );

  return [
    ...staticRoutes,
    ...products.products.map((p) => ({ url: `${base}/products/${p.urlSlug || p.slug || p.id}`, lastModified: new Date() })),
    ...collections.map((c) => ({ url: `${base}/collections/${c.slug}`, lastModified: new Date() })),
    ...categories.map((c) => ({ url: `${base}/categories/${c.slug}`, lastModified: new Date() })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date() })),
  ];
}
