import Link from 'next/link';
import type { BlogPost, Category, Collection, Product } from '@/lib/api';
import { ProductCard } from '@/components/theme/ProductCard';
import { safeImageUrl } from '@/lib/currency';
import { ShieldCheck, Truck, RotateCcw, Headphones } from 'lucide-react';

export function HeroBannerSection(props: Record<string, unknown>) {
  const heading = String(props.heading || props.title || 'Thoughtfully designed essentials.');
  const subheading = String(props.subheading || props.subtitle || 'Built to last. Curated for everyday living.');
  const ctaLabel = String(props.ctaLabel || props.buttonText || 'Shop all');
  const ctaHref = String(props.ctaHref || props.buttonLink || '/products');
  const imageUrl = typeof props.imageUrl === 'string' ? props.imageUrl : typeof props.image === 'string' ? props.image : '';

  return (
    <section className="relative w-full overflow-hidden bg-[var(--color-surface)]">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={heading}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className={`relative z-10 ${imageUrl ? 'bg-black/45 text-white' : 'text-[var(--color-fg)]'}`}>
        <div className="container-page py-24 sm:py-32 lg:py-40 flex flex-col items-start max-w-3xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight">
            {heading}
          </h1>
          <p className={`mt-5 text-base sm:text-lg max-w-xl ${imageUrl ? 'text-white/90' : 'text-[var(--color-muted)]'}`}>
            {subheading}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className={
                imageUrl
                  ? 'inline-flex items-center justify-center rounded-sm bg-white px-6 py-3 text-sm font-medium text-black hover:bg-white/90 transition'
                  : 'btn-primary'
              }
            >
              {ctaLabel}
            </Link>
            <Link
              href="/collections"
              className={
                imageUrl
                  ? 'inline-flex items-center justify-center rounded-sm border border-white px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition'
                  : 'btn-secondary'
              }
            >
              Browse collections
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CollectionGridSection({
  heading = 'Shop by collection',
  collections = [],
  limit = 4,
}: {
  heading?: string;
  collections?: Collection[];
  limit?: number;
}) {
  if (!collections.length) return null;
  return (
    <section className="container-page py-16">
      <div className="flex items-end justify-between mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold">{heading}</h2>
        <Link href="/collections" className="text-sm font-medium hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {collections.slice(0, limit).map((col) => {
          const img = safeImageUrl(col.imageUrl || col.image);
          return (
            <Link key={col.id} href={`/collections/${col.slug}`} className="group block">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-md bg-[var(--color-surface)]">
                {img ? (
                  <img
                    src={img}
                    alt={col.name || col.title || ''}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-[var(--color-muted)]">
                    {col.name || col.title}
                  </div>
                )}
              </div>
              <p className="mt-3 text-sm font-medium group-hover:underline">{col.name || col.title}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function CategoryGridSection({
  heading = 'Shop by category',
  categories = [],
  limit = 6,
}: {
  heading?: string;
  categories?: Category[];
  limit?: number;
}) {
  if (!categories.length) return null;
  return (
    <section className="container-page py-14">
      <div className="flex items-end justify-between mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold">{heading}</h2>
        <Link href="/categories" className="text-sm font-medium hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.slice(0, limit).map((cat) => {
          const img = safeImageUrl(cat.imageUrl || cat.image);
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="aspect-square w-full overflow-hidden rounded-full bg-[var(--color-surface)] border border-[var(--color-border)]">
                {img ? (
                  <img src={img} alt={cat.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[var(--color-muted)]">
                    {cat.name}
                  </div>
                )}
              </div>
              <span className="mt-2.5 text-sm font-medium group-hover:underline">{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function ProductGridSection({
  heading = 'Featured products',
  products = [],
  limit = 8,
}: {
  heading?: string;
  products?: Product[];
  limit?: number;
}) {
  if (!products.length) return null;
  return (
    <section className="container-page py-16">
      <div className="flex items-end justify-between mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold">{heading}</h2>
        <Link href="/products" className="text-sm font-medium hover:underline">
          Shop all
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
        {products.slice(0, limit).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function FeatureCardsSection({ heading }: { heading?: string }) {
  const items = [
    { icon: Truck, title: 'Fast shipping', text: 'Reliable nationwide delivery with live tracking.' },
    { icon: RotateCcw, title: 'Easy returns', text: 'Hassle-free 30-day return and exchange policy.' },
    { icon: ShieldCheck, title: 'Secure checkout', text: 'Encrypted payments via trusted gateways.' },
    { icon: Headphones, title: 'Dedicated support', text: 'Friendly help whenever you need it.' },
  ];
  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)]/60">
      <div className="container-page py-14">
        {heading && <h2 className="text-2xl font-semibold text-center mb-10">{heading}</h2>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col items-start gap-2">
              <Icon className="h-5 w-5 text-[var(--color-fg)]" />
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="text-sm text-[var(--color-muted)]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RichTextSection({ heading, body }: { heading?: string; body?: string }) {
  return (
    <section className="container-page py-16">
      <div className="mx-auto max-w-2xl text-center">
        {heading && <h2 className="text-2xl sm:text-3xl font-semibold mb-4">{heading}</h2>}
        {body && <p className="text-base text-[var(--color-muted)] leading-relaxed">{body}</p>}
      </div>
    </section>
  );
}

export function BlogTeaserSection({ heading = 'From the journal', posts = [], limit = 3 }: { heading?: string; posts?: BlogPost[]; limit?: number }) {
  if (!posts.length) return null;
  return (
    <section className="container-page py-16">
      <div className="flex items-end justify-between mb-8">
        <h2 className="text-2xl sm:text-3xl font-semibold">{heading}</h2>
        <Link href="/blog" className="text-sm font-medium hover:underline">
          Read all
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.slice(0, limit).map((post) => {
          const img = safeImageUrl(post.coverImage || post.image);
          return (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-md bg-[var(--color-surface)]">
                {img && (
                  <img src={img} alt={post.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
              </div>
              <h3 className="mt-3 text-base font-semibold group-hover:underline">{post.title}</h3>
              {post.excerpt && <p className="mt-1 text-sm text-[var(--color-muted)] line-clamp-2">{post.excerpt}</p>}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
