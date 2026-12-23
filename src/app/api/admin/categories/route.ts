import { NextRequest, NextResponse } from 'next/server';
import slugify from 'slugify';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import { FALLBACK_CATEGORIES } from '@/lib/fallback-data';
import { pingIndexNow } from '@/jobs/pingSearchEngines';
import { CLEAN_SITE_URL, SPICY_SITE_URL } from '@/lib/seo';

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ categories: FALLBACK_CATEGORIES });
  }

  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
    });
    if (categories.length === 0) {
      return NextResponse.json({ categories: FALLBACK_CATEGORIES });
    }
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json({ categories: FALLBACK_CATEGORIES });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json(
      { error: 'Admin role required to create categories' },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      nameHindi?: string;
      isAdult?: boolean;
      introText?: string;
    };

    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    const baseSlug =
      slugify(name, { lower: true, strict: true }) || `cat-${Date.now()}`;
    const slug = baseSlug.endsWith('-shayari')
      ? baseSlug
      : `${baseSlug}-shayari`;

    const isAdult = Boolean(body.isAdult);
    const introText =
      body.introText?.trim() ||
      `Best ${name} shayari in Hindi and Hinglish. Create HD Photo Cards and 9:16 Reels free.`;

    const seoTitle = isAdult
      ? `${name} 18+ Shayari in Hindi & Hinglish | SpicyShayari`
      : `${name} Shayari in Hindi & Hinglish | Vibears`;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        category: {
          id: Date.now(),
          name,
          nameHindi: body.nameHindi?.trim() || '',
          slug,
          isAdult,
          seoTitle,
          seoDesc: introText,
          introText,
        },
        simulated: true,
      });
    }

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `Category with slug "${slug}" already exists` },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        nameHindi: body.nameHindi?.trim() || '',
        slug,
        isAdult,
        pexelsQuery: isAdult ? 'crimson neon dark' : 'aesthetic moody dark',
        seoTitle,
        seoDesc: introText,
        introText,
      },
    });

    const baseUrl = isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;
    void pingIndexNow([`${baseUrl}/${category.slug}`], isAdult);

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
