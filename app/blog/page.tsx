import Link from 'next/link';
import { getBlogPosts } from '@/lib/api';
import { safeImageUrl } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function BlogListPage() {
  const posts = await getBlogPosts();
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-8">Journal</h1>
      {posts.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)]">No articles published yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
              <div className="aspect-[16/10] rounded-md overflow-hidden bg-[var(--color-surface)]">
                {safeImageUrl(post.coverImage || post.image) && (
                  <img src={safeImageUrl(post.coverImage || post.image)} alt={post.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                )}
              </div>
              <h2 className="mt-3 text-lg font-semibold group-hover:underline">{post.title}</h2>
              {post.excerpt && <p className="mt-1 text-sm text-[var(--color-muted)] line-clamp-2">{post.excerpt}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
