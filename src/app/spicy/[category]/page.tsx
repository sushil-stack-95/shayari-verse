import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategories, getCategoryBySlug, getShayaris } from '@/lib/data';
import { SPICY_HOSTNAME, SPICY_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { AdsterraBanner } from '@/components/AdsterraBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = await getCategoryBySlug(category, true);
  if (!cat) return { title: 'Category Not Found' };

  return {
    title: cat.seoTitle,
    description: cat.seoDesc,
    alternates: { canonical: `${SPICY_SITE_URL}/${cat.slug}` },
  };
}

export default async function SpicyCategoryPage({ params }: Props) {
  const { category } = await params;
  const [cat, categories, shayaris, gifts] = await Promise.all([
    getCategoryBySlug(category, true),
    getCategories(true),
    getShayaris({ isAdult: true, categorySlug: category, limit: 100 }),
    getProductsByCategory(category, 3),
  ]);

  if (!cat) notFound();

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-rose-500/20 bg-white/[0.03] p-6 sm:p-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
          18+ Adults Only
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          {cat.name}
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl">
          {cat.introText || cat.seoDesc}
        </p>
      </section>

      <ShayariFeed
        shayaris={shayaris}
        categories={categories}
        activeCategorySlug={cat.slug}
        watermarkDomain={SPICY_HOSTNAME}
        enableAds={true}
        adNetwork="adsterra"
      />

      <GiftSuggestions products={gifts} />

      <AdsterraBanner variant="banner-300x250" />
    </div>
  );
}
