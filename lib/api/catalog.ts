import { apiFetch } from './client';
import type { BlogPost, Brand, Category, CmsPage, Collection, Menu, MenuItem } from './types';

function unwrapArray<T>(res: unknown, key: string): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === 'object' && key in res) {
    const val = (res as Record<string, unknown>)[key];
    if (Array.isArray(val)) return val as T[];
  }
  return [];
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/categories');
    return unwrapArray<Category>(res, 'categories');
  } catch {
    return [];
  }
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/collections');
    return unwrapArray<Collection>(res, 'collections');
  } catch {
    return [];
  }
}

export async function getBrands(): Promise<Brand[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/brands');
    return unwrapArray<Brand>(res, 'brands');
  } catch {
    return [];
  }
}

export async function getMenus(): Promise<Menu[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/menus');
    return unwrapArray<Menu>(res, 'menus');
  } catch {
    return [];
  }
}

export async function getMenuByHandle(handle: string): Promise<MenuItem[]> {
  try {
    const res = await apiFetch<{ menu?: { items?: MenuItem[] }; items?: MenuItem[] } | MenuItem[]>(
      `/api/storefront/catalog/menus/${encodeURIComponent(handle)}`
    );
    if (Array.isArray(res)) return res;
    return res.items || res.menu?.items || [];
  } catch {
    return [];
  }
}

export async function getPages(): Promise<CmsPage[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/pages');
    return unwrapArray<CmsPage>(res, 'pages');
  } catch {
    return [];
  }
}

export async function getPageBySlug(slug: string): Promise<CmsPage | null> {
  try {
    const res = await apiFetch<CmsPage | { page?: CmsPage }>(
      `/api/storefront/catalog/pages/${encodeURIComponent(slug)}`
    );
    if (res && typeof res === 'object' && 'page' in res && res.page) return res.page;
    return res as CmsPage;
  } catch {
    return null;
  }
}

export async function getPolicyBySlug(slug: string): Promise<CmsPage | null> {
  try {
    const res = await apiFetch<CmsPage | { page?: CmsPage }>(
      `/api/storefront/catalog/policies/${encodeURIComponent(slug)}`
    );
    if (res && typeof res === 'object' && 'page' in res && res.page) return res.page;
    return res as CmsPage;
  } catch {
    return null;
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const res = await apiFetch('/api/storefront/catalog/blogs');
    return unwrapArray<BlogPost>(res, 'posts').length
      ? unwrapArray<BlogPost>(res, 'posts')
      : unwrapArray<BlogPost>(res, 'blogs');
  } catch {
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await apiFetch<BlogPost | { post?: BlogPost; blog?: BlogPost }>(
      `/api/storefront/catalog/blogs/${encodeURIComponent(slug)}`
    );
    if (res && typeof res === 'object') {
      if ('post' in res && res.post) return res.post;
      if ('blog' in res && res.blog) return res.blog;
    }
    return res as BlogPost;
  } catch {
    return null;
  }
}
