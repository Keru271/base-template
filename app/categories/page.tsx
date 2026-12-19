import Link from 'next/link';
import { getCategories } from '@/lib/api';
import { safeImageUrl } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-8">Categories</h1>
      {categories.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)]">No categories available yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/categories/${c.slug}`} className="group block text-center">
              <div className="aspect-square rounded-full overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)]">
                {safeImageUrl(c.imageUrl || c.image) && (
                  <img src={safeImageUrl(c.imageUrl || c.image)} alt={c.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                )}
              </div>
              <h2 className="mt-3 text-sm font-medium group-hover:underline">{c.name}</h2>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
