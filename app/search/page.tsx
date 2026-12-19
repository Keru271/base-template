import { getProducts } from '@/lib/api';
import { CatalogView } from '@/components/catalog/CatalogView';

export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const res = await getProducts({ search: q || undefined, limit: 12 });
  return (
    <CatalogView
      title={q ? `Search results for "${q}"` : 'Search'}
      searchQuery={q}
      initialProducts={res.products}
    />
  );
}
