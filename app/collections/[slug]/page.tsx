import { getProducts } from '@/lib/api';
import { CatalogView } from '@/components/catalog/CatalogView';

export const dynamic = 'force-dynamic';

export default async function CollectionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const res = await getProducts({ collection: slug, limit: 12 });
  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  return <CatalogView title={label} collection={slug} initialProducts={res.products} />;
}
