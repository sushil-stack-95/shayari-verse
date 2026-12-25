import giftsData from '@/data/gifts.json';
import { prisma } from './prisma';

export type GiftMoodCategory =
  | 'love'
  | 'sad'
  | 'birthday'
  | 'sorry'
  | 'friendship'
  | 'bhakti'
  | 'deals';

export interface AffiliateProduct {
  id: number;
  slug: string;
  title: string;
  category: GiftMoodCategory;
  platform: 'amazon' | 'flipkart' | 'meesho' | 'myntra' | 'bank';
  affiliate_url: string;
  image_url: string;
  cta_text: string;
  price_label?: string | null;
  is_active: boolean;
  clicks: number;
}

function mapDbRow(row: {
  id: number;
  slug: string;
  title: string;
  category: string;
  platform: string;
  affiliateUrl: string;
  imageUrl: string;
  ctaText: string;
  priceLabel: string | null;
  isActive: boolean;
  clicks: number;
}): AffiliateProduct {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: (row.category as GiftMoodCategory) || 'love',
    platform: (row.platform as AffiliateProduct['platform']) || 'amazon',
    affiliate_url: row.affiliateUrl,
    image_url: row.imageUrl,
    cta_text: row.ctaText,
    price_label: row.priceLabel,
    is_active: row.isActive,
    clicks: row.clicks,
  };
}

export function mapCategoryToGiftMood(categorySlugOrMood?: string): GiftMoodCategory {
  const s = (categorySlugOrMood || '').toLowerCase();
  if (s.includes('mahadev') || s.includes('bhakti') || s.includes('pooja')) {
    return 'bhakti';
  }
  if (s.includes('attitude') || s.includes('motivational') || s.includes('zindagi') || s.includes('desh')) {
    return 'deals';
  }
  if (s.includes('birthday') || s.includes('anniversary') || s.includes('new-year') || s.includes('christmas')) {
    return 'birthday';
  }
  if (s.includes('dosti') || s.includes('friend') || s.includes('funny') || s.includes('comedy')) {
    return 'friendship';
  }
  if (s.includes('sorry') || s.includes('maafi')) {
    return 'sorry';
  }
  if (s.includes('sad') || s.includes('bewafa') || s.includes('breakup') || s.includes('alone') || s.includes('dard') || s.includes('yaad') || s.includes('ghalib') || s.includes('poem')) {
    return 'sad';
  }
  return 'love';
}

export async function getAllActiveProducts(): Promise<AffiliateProduct[]> {
  if (process.env.DATABASE_URL) {
    try {
      const rows = await prisma.affiliateProduct.findMany({
        where: { isActive: true },
        orderBy: { id: 'desc' },
      });
      if (rows.length > 0) return rows.map(mapDbRow);
    } catch {
      // Fallback to static JSON if DB table not ready
    }
  }
  return (giftsData as AffiliateProduct[]).filter((item) => item.is_active);
}

export async function getProductsByCategory(
  category: string,
  limit = 3
): Promise<AffiliateProduct[]> {
  const mood = mapCategoryToGiftMood(category);
  const all = await getAllActiveProducts();
  const matched = all.filter((item) => item.category === mood);
  if (matched.length >= limit) return matched.slice(0, limit);
  const extras = all.filter((item) => item.category !== mood);
  return [...matched, ...extras].slice(0, limit);
}

export async function getProductBySlug(
  slug: string
): Promise<AffiliateProduct | undefined> {
  if (process.env.DATABASE_URL) {
    try {
      const row = await prisma.affiliateProduct.findFirst({
        where: { slug, isActive: true },
      });
      if (row) return mapDbRow(row);
    } catch {
      // Fallback to static JSON
    }
  }
  return (giftsData as AffiliateProduct[]).find(
    (item) => item.slug === slug && item.is_active
  );
}

export async function incrementClickCount(id: number): Promise<void> {
  if (process.env.DATABASE_URL) {
    try {
      await prisma.affiliateProduct.update({
        where: { id },
        data: { clicks: { increment: 1 } },
      });
      return;
    } catch {
      // Ignore if item came from static fallback
    }
  }
  console.log(`[Affiliate Click] Product ID: ${id}`);
}
