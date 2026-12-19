import Link from 'next/link';
import { getCollections } from '@/lib/api';
import { safeImageUrl } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-8">Collections</h1>
      {collections.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)]">No collections available yet.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((c) => (
            <Link key={c.id} href={`/collections/${c.slug}`} className="group block">
              <div className="aspect-[4/5] rounded-md overflow-hidden bg-[var(--color-surface)]">
                {safeImageUrl(c.imageUrl || c.image) && (
                  <img src={safeImageUrl(c.imageUrl || c.image)} alt={c.name || c.title || ''} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                )}
              </div>
              <h2 className="mt-3 text-base font-medium group-hover:underline">{c.name || c.title}</h2>
              {c.description && <p className="text-xs text-[var(--color-muted)] line-clamp-2 mt-0.5">{c.description}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
