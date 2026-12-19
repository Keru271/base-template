import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const authHeader = request.headers.get('x-revalidate-secret') || request.nextUrl.searchParams.get('secret');
  if (secret && authHeader !== secret) {
    return NextResponse.json({ message: 'Invalid secret' }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const path = typeof body.path === 'string' ? body.path : '/';
  revalidatePath(path);
  return NextResponse.json({ revalidated: true, path, timestamp: Date.now() });
}
