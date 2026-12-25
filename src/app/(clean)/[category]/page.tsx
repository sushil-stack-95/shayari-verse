import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategories, getCategoryBySlug, getShayaris } from '@/lib/data';
import { CLEAN_HOSTNAME, CLEAN_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { AdBanner } from '@/components/AdBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = await getCategoryBySlug(category, false);
  if (!cat) return { title: 'Category Not Found' };

  const url = `${CLEAN_SITE_URL}/${cat.slug}`;
  return {
    title: cat.seoTitle,
    description: cat.seoDesc,
    alternates: { canonical: url },
    openGraph: {
      title: cat.seoTitle,
      description: cat.seoDesc,
      url,
      type: 'website',
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const [cat, categories, shayaris, gifts] = await Promise.all([
    getCategoryBySlug(category, false),
    getCategories(false),
    getShayaris({ isAdult: false, categorySlug: category, limit: 100 }),
    getProductsByCategory(category, 3),
  ]);

  if (!cat) notFound();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: CLEAN_SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: cat.name,
        item: `${CLEAN_SITE_URL}/${cat.slug}`,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
          {cat.nameHindi || 'Shayari Collection'}
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          {cat.name} Shayari in Hindi &amp; Hinglish
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
          {cat.introText || cat.seoDesc}
        </p>
      </section>

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '9957483000'}
        format="auto"
        minHeightClass="min-h-[90px]"
      />

      <ShayariFeed
        shayaris={shayaris}
        categories={categories}
        activeCategorySlug={cat.slug}
        watermarkDomain={CLEAN_HOSTNAME}
        enableAds={true}
      />

      <GiftSuggestions products={gifts} />

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || '2047716749'}
        format="auto"
        minHeightClass="min-h-[90px]"
      />
    </div>
  );
}
