import Link from 'next/link';
import { getBrands } from '@/lib/api';
import { safeImageUrl } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-8">Brands</h1>
      {brands.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)]">No brands available yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/products?brand=${encodeURIComponent(b.slug)}`}
              className="flex flex-col items-center justify-center rounded-lg border border-[var(--color-border)] p-6 hover:border-[var(--color-fg)] transition"
            >
              {safeImageUrl(b.logo || b.image) ? (
                <img src={safeImageUrl(b.logo || b.image)} alt={b.name} className="h-12 w-auto object-contain mb-3" />
              ) : null}
              <span className="text-sm font-medium text-center">{b.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
