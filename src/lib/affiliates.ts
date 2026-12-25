import giftsData from '@/data/gifts.json';

export type GiftMoodCategory = 'love' | 'sad' | 'birthday' | 'sorry' | 'friendship';

export interface AffiliateProduct {
  id: number;
  slug: string;
  title: string;
  category: GiftMoodCategory;
  platform: 'amazon' | 'flipkart' | 'meesho';
  affiliate_url: string;
  image_url: string;
  cta_text: string;
  price_label?: string | null;
  is_active: boolean;
  clicks: number;
}

export function mapCategoryToGiftMood(categorySlugOrMood?: string): GiftMoodCategory {
  const s = (categorySlugOrMood || '').toLowerCase();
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
  return (giftsData as AffiliateProduct[]).find(
    (item) => item.slug === slug && item.is_active
  );
}

export async function incrementClickCount(id: number): Promise<void> {
  // Ready to persist to DB when an affiliate_products table is migrated
  console.log(`[Affiliate Click] Product ID: ${id}`);
}
