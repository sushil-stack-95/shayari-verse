import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getShayariBySlug, getShayaris } from '@/lib/data';
import { CLEAN_HOSTNAME, CLEAN_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { ShayariHeroActions } from '@/components/ShayariHeroActions';
import { AdBanner } from '@/components/AdBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getShayariBySlug(slug, false);
  if (!item) return { title: 'Shayari Not Found' };

  const title = `${item.mood} Shayari — ${item.textHinglish.split('\n')[0].slice(0, 55)}`;
  const description = `${item.textHinglish.replace(/\n/g, ' ')} — Read in Hindi & Hinglish or create HD Photo Card & 9:16 Reel on Vibears.in.`;
  const url = `${CLEAN_SITE_URL}/shayari/${item.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
    },
  };
}

export default async function ShayariDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getShayariBySlug(slug, false);
  if (!item) notFound();

  const related = (
    await getShayaris({
      isAdult: false,
      categorySlug: item.categorySlug,
      limit: 6,
    })
  ).filter((s) => s.slug !== item.slug);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.textHinglish.split('\n')[0],
    articleBody: `${item.textHindi}\n\n${item.textHinglish}`,
    inLanguage: ['hi', 'en'],
    mainEntityOfPage: `${CLEAN_SITE_URL}/shayari/${item.slug}`,
    publisher: {
      '@type': 'Organization',
      name: 'Vibears.in',
      url: CLEAN_SITE_URL,
    },
  };

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <nav className="flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white">
          Home
        </Link>
        <span>/</span>
        {item.categorySlug && (
          <>
            <Link href={`/${item.categorySlug}`} className="hover:text-white">
              {item.categoryName || item.categorySlug}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-zinc-200 truncate">{item.mood} Shayari</span>
      </nav>

      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-rose-950/30 via-[#0d0d14] to-black p-6 sm:p-10 space-y-6">
        <span className="inline-flex rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 border border-rose-500/20">
          {item.mood} • {item.lineCount} Line Shayari
        </span>

        <div className="space-y-4">
          <h1 className="whitespace-pre-line text-2xl sm:text-3xl font-bold text-white leading-relaxed">
            {item.textHindi}
          </h1>
          <p className="whitespace-pre-line text-lg sm:text-xl text-zinc-300 leading-relaxed">
            {item.textHinglish}
          </p>
        </div>

        <ShayariHeroActions
          shayari={item}
          shayarisList={[item, ...related]}
          watermarkDomain={CLEAN_HOSTNAME}
        />
      </section>

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DETAIL || '8644401332'}
        format="auto"
        minHeightClass="min-h-[250px]"
      />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">
          Customize Photo Card / Reel &amp; More {item.mood} Shayari
        </h2>
        <ShayariFeed
          shayaris={[item, ...related]}
          watermarkDomain={CLEAN_HOSTNAME}
          enableAds={true}
        />
      </section>

      <GiftSuggestions
        products={await getProductsByCategory(item.categorySlug || item.mood, 3)}
      />

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || '2047716749'}
        format="auto"
        minHeightClass="min-h-[90px]"
      />
    </div>
  );
}
