import { NextResponse } from 'next/server';
import { getProductBySlug, incrementClickCount } from '@/lib/affiliates';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.is_active) {
    return NextResponse.redirect(new URL('/gifts', request.url));
  }

  await incrementClickCount(product.id);

  return NextResponse.redirect(product.affiliate_url, {
    status: 302,
    headers: {
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
}
