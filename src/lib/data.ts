import { prisma } from './prisma';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SHAYARIS,
  type CategoryItem,
  type ShayariItem,
} from './fallback-data';

export async function getCategories(isAdult: boolean): Promise<CategoryItem[]> {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_CATEGORIES.filter((c) => c.isAdult === isAdult);
  }
  try {
    const rows = await prisma.category.findMany({
      where: { isAdult },
      orderBy: { id: 'asc' },
    });
    if (rows.length === 0) {
      return FALLBACK_CATEGORIES.filter((c) => c.isAdult === isAdult);
    }
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      nameHindi: r.nameHindi,
      slug: r.slug,
      isAdult: r.isAdult,
      pexelsQuery: r.pexelsQuery,
      seoTitle: r.seoTitle,
      seoDesc: r.seoDesc,
      introText: r.introText || '',
    }));
  } catch {
    return FALLBACK_CATEGORIES.filter((c) => c.isAdult === isAdult);
  }
}

export async function getCategoryBySlug(
  slug: string,
  isAdult: boolean
): Promise<CategoryItem | null> {
  if (!process.env.DATABASE_URL) {
    return (
      FALLBACK_CATEGORIES.find(
        (c) => c.slug === slug && c.isAdult === isAdult
      ) ?? null
    );
  }
  try {
    const r = await prisma.category.findFirst({
      where: { slug, isAdult },
    });
    if (!r) {
      return (
        FALLBACK_CATEGORIES.find(
          (c) => c.slug === slug && c.isAdult === isAdult
        ) ?? null
      );
    }
    return {
      id: r.id,
      name: r.name,
      nameHindi: r.nameHindi,
      slug: r.slug,
      isAdult: r.isAdult,
      pexelsQuery: r.pexelsQuery,
      seoTitle: r.seoTitle,
      seoDesc: r.seoDesc,
      introText: r.introText || '',
    };
  } catch {
    return (
      FALLBACK_CATEGORIES.find(
        (c) => c.slug === slug && c.isAdult === isAdult
      ) ?? null
    );
  }
}

export async function getShayaris(options: {
  isAdult: boolean;
  categorySlug?: string;
  limit?: number;
  lang?: string;
}): Promise<ShayariItem[]> {
  const { isAdult, categorySlug, limit = 100, lang } = options;

  const fallback = FALLBACK_SHAYARIS.filter((s) => {
    if (s.isAdult !== isAdult) return false;
    if (categorySlug && s.categorySlug !== categorySlug) return false;
    return true;
  }).slice(0, limit);

  if (!process.env.DATABASE_URL) return fallback;

  try {
    const rows = await prisma.shayari.findMany({
      where: {
        isAdult,
        status: 'PUBLISHED',
        ...(categorySlug
          ? {
              categories: {
                some: { category: { slug: categorySlug } },
              },
            }
          : {}),
        ...(lang && lang !== 'hi'
          ? {
              translations: {
                some: { lang },
              },
            }
          : {}),
      },
      include: {
        categories: {
          include: { category: true },
          take: 1,
        },
        translations: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    if (rows.length === 0) return fallback;

    return rows.map((r) => {
      const translations: Record<string, { text: string; romanText?: string }> = {};
      for (const t of r.translations) {
        translations[t.lang] = {
          text: t.text,
          romanText: t.romanText || undefined,
        };
      }
      return {
        id: r.id,
        slug: r.slug,
        textHindi: r.textHindi,
        textHinglish: r.textHinglish,
        lineCount: r.lineCount,
        mood: r.mood,
        isAdult: r.isAdult,
        viewsCount: r.viewsCount,
        sharesCount: r.sharesCount,
        defaultBgUrl: r.defaultBgUrl,
        categorySlug: r.categories[0]?.category.slug,
        categoryName: r.categories[0]?.category.name,
        translations,
      };
    });
  } catch {
    return fallback;
  }
}

export async function getShayariBySlug(
  slug: string,
  isAdult: boolean
): Promise<ShayariItem | null> {
  const fallback =
    FALLBACK_SHAYARIS.find((s) => s.slug === slug && s.isAdult === isAdult) ??
    null;

  if (!process.env.DATABASE_URL) return fallback;

  try {
    const r = await prisma.shayari.findFirst({
      where: { slug, isAdult, status: 'PUBLISHED' },
      include: {
        categories: {
          include: { category: true },
          take: 1,
        },
        translations: true,
      },
    });
    if (!r) return fallback;
    const translations: Record<string, { text: string; romanText?: string }> = {};
    for (const t of r.translations) {
      translations[t.lang] = {
        text: t.text,
        romanText: t.romanText || undefined,
      };
    }
    return {
      id: r.id,
      slug: r.slug,
      textHindi: r.textHindi,
      textHinglish: r.textHinglish,
      lineCount: r.lineCount,
      mood: r.mood,
      isAdult: r.isAdult,
      viewsCount: r.viewsCount,
      sharesCount: r.sharesCount,
      defaultBgUrl: r.defaultBgUrl,
      categorySlug: r.categories[0]?.category.slug,
      categoryName: r.categories[0]?.category.name,
      translations,
    };
  } catch {
    return fallback;
  }
}
