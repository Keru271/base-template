import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-muted)]">404</p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 text-sm text-[var(--color-muted)]">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/products" className="btn-secondary">Browse products</Link>
      </div>
    </div>
  );
}
