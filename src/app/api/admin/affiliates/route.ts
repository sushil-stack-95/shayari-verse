import { NextRequest, NextResponse } from 'next/server';
import slugify from 'slugify';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import giftsData from '@/data/gifts.json';

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      products: giftsData.map((g) => ({
        id: g.id,
        slug: g.slug,
        title: g.title,
        category: g.category,
        platform: g.platform,
        affiliateUrl: g.affiliate_url,
        imageUrl: g.image_url,
        ctaText: g.cta_text,
        priceLabel: g.price_label || null,
        isActive: g.is_active,
        clicks: g.clicks || 0,
      })),
    });
  }

  try {
    const products = await prisma.affiliateProduct.findMany({
      orderBy: { id: 'desc' },
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ products: [] });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json(
      { error: 'Admin role required to add affiliate products' },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      platform?: string;
      affiliateUrl?: string;
      imageUrl?: string;
      ctaText?: string;
      priceLabel?: string;
    };

    const title = body.title?.trim();
    const affiliateUrl = body.affiliateUrl?.trim();
    if (!title || !affiliateUrl) {
      return NextResponse.json(
        { error: 'Title and Affiliate URL are required' },
        { status: 400 }
      );
    }

    const category = body.category?.trim() || 'love';
    const platform = body.platform?.trim() || 'amazon';
    const baseSlug =
      slugify(title, { lower: true, strict: true }).slice(0, 80) || 'gift';
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    const imageUrl = body.imageUrl?.trim() || `/images/gifts/${category}.svg`;
    const ctaText =
      body.ctaText?.trim() ||
      (platform === 'flipkart'
        ? 'Check Price on Flipkart'
        : platform === 'meesho'
          ? 'Check Price on Meesho'
          : 'Check Price on Amazon');

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        product: {
          id: Date.now(),
          slug,
          title,
          category,
          platform,
          affiliateUrl,
          imageUrl,
          ctaText,
          priceLabel: body.priceLabel?.trim() || null,
          isActive: true,
          clicks: 0,
        },
        simulated: true,
      });
    }

    const product = await prisma.affiliateProduct.create({
      data: {
        slug,
        title,
        category,
        platform,
        affiliateUrl,
        imageUrl,
        ctaText,
        priceLabel: body.priceLabel?.trim() || null,
        isActive: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create affiliate product' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await req.json()) as {
    id?: number;
    isActive?: boolean;
    title?: string;
    affiliateUrl?: string;
    priceLabel?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, simulated: true });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
  if (typeof body.title === 'string' && body.title.trim()) data.title = body.title.trim();
  if (typeof body.affiliateUrl === 'string' && body.affiliateUrl.trim())
    data.affiliateUrl = body.affiliateUrl.trim();
  if (typeof body.priceLabel === 'string')
    data.priceLabel = body.priceLabel.trim() || null;

  const product = await prisma.affiliateProduct.update({
    where: { id: body.id },
    data,
  });

  return NextResponse.json({ product });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = (await req.json()) as { id?: number };
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, simulated: true });
  }

  await prisma.affiliateProduct.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
