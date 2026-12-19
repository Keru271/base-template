import { getBlogPosts, getCategories, getCollections, getProducts, getStorefrontTheme } from '@/lib/api';
import { SectionResolver } from '@/lib/sections/SectionResolver';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [themeData, productsRes, collections, categories, posts] = await Promise.all([
    getStorefrontTheme(),
    getProducts({ limit: 8 }),
    getCollections(),
    getCategories(),
    getBlogPosts(),
  ]);

  const sections = themeData.sections || themeData.homeSections || [];

  return (
    <SectionResolver
      sections={sections}
      data={{
        products: productsRes.products,
        collections,
        categories,
        posts,
      }}
    />
  );
}
