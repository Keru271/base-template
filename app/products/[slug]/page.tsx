import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/api';
import { ProductDetailView } from '@/components/product/ProductDetailView';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return <ProductDetailView product={product} />;
}
