import { NextRequest, NextResponse } from 'next/server';

/**
 * Multi-tenant Store Resolver (Next.js 16 proxy.ts)
 * Extracts host/subdomain/env and injects x-store-host / x-store-id / x-store-slug
 * headers so Server Components automatically resolve the correct tenant store.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);

  const host =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';

  if (host) {
    requestHeaders.set('x-store-host', host);
  }

  if (process.env.NEXT_PUBLIC_STORE_ID && !requestHeaders.get('x-store-id')) {
    requestHeaders.set('x-store-id', process.env.NEXT_PUBLIC_STORE_ID);
  }

  if (process.env.NEXT_PUBLIC_STORE_SLUG && !requestHeaders.get('x-store-slug')) {
    requestHeaders.set('x-store-slug', process.env.NEXT_PUBLIC_STORE_SLUG);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
