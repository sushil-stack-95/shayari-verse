import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { FALLBACK_CATEGORIES, FALLBACK_SHAYARIS } from '../src/lib/fallback-data';
import { hashPassword } from '../src/lib/auth';
import giftsData from '../src/data/gifts.json';
import starterTranslations from '../src/data/translations-starter.json';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Vibears categories, admin user, and 1,600+ shayaris...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@vibears.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'change-me-strong-password';

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Vibears Admin',
      passwordHash: hashPassword(adminPassword),
      role: 'ADMIN',
    },
  });

  const categoryIdBySlug = new Map<string, number>();

  for (const cat of FALLBACK_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        nameHindi: cat.nameHindi,
        isAdult: cat.isAdult,
        pexelsQuery: cat.pexelsQuery,
        seoTitle: cat.seoTitle,
        seoDesc: cat.seoDesc,
        introText: cat.introText,
      },
      create: {
        name: cat.name,
        nameHindi: cat.nameHindi,
        slug: cat.slug,
        isAdult: cat.isAdult,
        pexelsQuery: cat.pexelsQuery,
        seoTitle: cat.seoTitle,
        seoDesc: cat.seoDesc,
        introText: cat.introText,
      },
    });
    categoryIdBySlug.set(cat.slug, saved.id);
  }

  // Batch-insert shayaris idempotently (skipDuplicates avoids re-inserting on redeploys)
  const shayariRows = FALLBACK_SHAYARIS.map((item) => {
    const normalized = item.textHinglish
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const contentHash = crypto
      .createHash('sha256')
      .update(normalized || item.slug)
      .digest('hex');

    return {
      slug: item.slug,
      contentHash,
      textHindi: item.textHindi,
      textHinglish: item.textHinglish,
      lineCount: item.lineCount,
      mood: item.mood,
      isAdult: item.isAdult,
      status: 'PUBLISHED',
      viewsCount: item.viewsCount,
      sharesCount: item.sharesCount,
      defaultBgUrl: item.defaultBgUrl,
    };
  });

  await prisma.shayari.createMany({
    data: shayariRows,
    skipDuplicates: true,
  });

  // Link shayaris to their categories idempotently
  const dbShayaris = await prisma.shayari.findMany({
    select: { id: true, slug: true },
  });
  const shayariIdBySlug = new Map(dbShayaris.map((s) => [s.slug, s.id]));

  const linkRows: Array<{ shayariId: number; categoryId: number }> = [];
  for (const item of FALLBACK_SHAYARIS) {
    const shayariId = shayariIdBySlug.get(item.slug);
    const categoryId = item.categorySlug
      ? categoryIdBySlug.get(item.categorySlug)
      : undefined;
    if (shayariId && categoryId) {
      linkRows.push({ shayariId, categoryId });
    }
  }

  if (linkRows.length > 0) {
    await prisma.shayariCategory.createMany({
      data: linkRows,
      skipDuplicates: true,
    });
  }

  // Seed Phase 1 multilingual translations (English & Punjabi) idempotently
  const transRows: Array<{
    shayariId: number;
    lang: string;
    text: string;
    romanText: string | null;
  }> = [];
  for (const t of starterTranslations as Array<{
    slug: string;
    lang: string;
    text: string;
    romanText?: string;
  }>) {
    const shayariId = shayariIdBySlug.get(t.slug);
    if (shayariId && t.text) {
      transRows.push({
        shayariId,
        lang: t.lang,
        text: t.text,
        romanText: t.romanText || null,
      });
    }
  }
  if (transRows.length > 0) {
    await prisma.shayariTranslation.createMany({
      data: transRows,
      skipDuplicates: true,
    });
  }

  // Normalize inflated legacy initial page_views count to 1,000 base
  const pageViewStat = await prisma.siteStat.findUnique({
    where: { key: 'page_views' },
  });
  if (pageViewStat && pageViewStat.count > 100000) {
    await prisma.siteStat.update({
      where: { key: 'page_views' },
      data: { count: 1000 },
    });
  }

  await prisma.affiliateProduct.updateMany({
    where: { affiliateUrl: { contains: 'YOUR-TAG-21' } },
    data: { isActive: false },
  });

  await prisma.affiliateProduct.createMany({
    data: giftsData.map((g) => ({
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
    skipDuplicates: true,
  });

  console.log(
    `Seed completed: ${FALLBACK_CATEGORIES.length} categories, ${shayariRows.length} shayaris.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
