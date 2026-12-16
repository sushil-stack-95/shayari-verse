import { NextRequest, NextResponse } from 'next/server';
import { getShayaris } from '@/lib/data';
import { isSpicyHost } from '@/lib/seo';

export async function GET(req: NextRequest) {
  const isAdult = isSpicyHost(req.headers.get('host'));
  const { searchParams } = new URL(req.url);
  const categorySlug = searchParams.get('category') || undefined;
  const limitParam = Number(searchParams.get('limit') || 30);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : 30;

  const shayaris = await getShayaris({ isAdult, categorySlug, limit });
  return NextResponse.json({ shayaris });
}
