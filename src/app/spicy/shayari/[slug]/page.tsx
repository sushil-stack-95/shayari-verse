import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getShayariBySlug, getShayaris } from '@/lib/data';
import { SPICY_HOSTNAME, SPICY_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { ShayariHeroActions } from '@/components/ShayariHeroActions';
import { AdsterraBanner } from '@/components/AdsterraBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getShayariBySlug(slug, true);
  if (!item) return { title: 'Shayari Not Found' };

  return {
    title: `${item.mood} (18+) — ${item.textHinglish.split('\n')[0].slice(0, 50)}`,
    description: item.textHinglish.replace(/\n/g, ' '),
    alternates: { canonical: `${SPICY_SITE_URL}/shayari/${item.slug}` },
  };
}

export default async function SpicyShayariDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getShayariBySlug(slug, true);
  if (!item) notFound();

  const related = (
    await getShayaris({
      isAdult: true,
      categorySlug: item.categorySlug,
      limit: 6,
    })
  ).filter((s) => s.slug !== item.slug);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-rose-500/20 bg-gradient-to-br from-rose-950/40 via-[#0d0d14] to-black p-6 sm:p-10 space-y-4">
        <span className="inline-flex rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-300">
          {item.mood} • 18+
        </span>
        <h1 className="whitespace-pre-line text-2xl sm:text-3xl font-bold text-white leading-relaxed">
          {item.textHindi}
        </h1>
        <p className="whitespace-pre-line text-lg text-zinc-300 leading-relaxed">
          {item.textHinglish}
        </p>

        <ShayariHeroActions
          shayari={item}
          shayarisList={[item, ...related]}
          watermarkDomain={SPICY_HOSTNAME}
        />
      </section>

      <AdsterraBanner variant="banner-300x250" />

      <ShayariFeed
        shayaris={[item, ...related]}
        watermarkDomain={SPICY_HOSTNAME}
        enableAds={true}
        adNetwork="adsterra"
      />

      <GiftSuggestions
        products={await getProductsByCategory(item.categorySlug || item.mood, 3)}
      />
    </div>
  );
}
