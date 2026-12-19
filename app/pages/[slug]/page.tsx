import { notFound } from 'next/navigation';
import { getPageBySlug } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function CmsCustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();

  const body = page.content || page.body || page.html || '';

  return (
    <article className="container-page py-14 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-6">{page.title}</h1>
      <div className="prose prose-neutral max-w-none text-sm leading-relaxed text-[var(--color-muted)] whitespace-pre-line">
        {body}
      </div>
    </article>
  );
}
