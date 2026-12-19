import { getPolicyBySlug } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = await getPolicyBySlug(slug);
  const title = policy?.title || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  const content =
    policy?.content ||
    policy?.body ||
    policy?.html ||
    'This store policy is managed from your CMS dashboard. Please contact support if you have any questions.';

  return (
    <article className="container-page py-14 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-semibold mb-6">{title}</h1>
      <div className="text-sm leading-relaxed text-[var(--color-muted)] whitespace-pre-line">{content}</div>
    </article>
  );
}
