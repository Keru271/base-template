import { getProducts } from '@/lib/api';
import { CatalogView } from '@/components/catalog/CatalogView';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const res = await getProducts({ limit: 12 });
  return <CatalogView title="All Products" description="Browse our full catalog with filters and sorting." initialProducts={res.products} />;
}
