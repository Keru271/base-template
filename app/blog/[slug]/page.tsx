import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBlogPostBySlug } from '@/lib/api';
import { safeImageUrl } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();
  const img = safeImageUrl(post.coverImage || post.image);

  return (
    <article className="container-page py-12 max-w-3xl">
      <Link href="/blog" className="text-xs text-[var(--color-muted)] hover:underline">&larr; Back to journal</Link>
      <h1 className="mt-4 text-3xl sm:text-4xl font-semibold">{post.title}</h1>
      {(post.author || post.publishedAt) && (
        <p className="mt-2 text-xs text-[var(--color-muted)]">
          {post.author}{post.author && post.publishedAt ? ' · ' : ''}{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ''}
        </p>
      )}
      {img && <img src={img} alt={post.title} className="mt-6 w-full rounded-lg object-cover aspect-[16/9] bg-[var(--color-surface)]" />}
      <div className="mt-8 text-base leading-relaxed text-[var(--color-fg)]/90 whitespace-pre-line">
        {post.content || post.body || post.excerpt}
      </div>
    </article>
  );
}
