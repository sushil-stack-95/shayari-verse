import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategories, getShayaris } from '@/lib/data';
import { CLEAN_HOSTNAME, CLEAN_SITE_URL, SITE_NAME } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { AdBanner } from '@/components/AdBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

export const metadata: Metadata = {
  title: `${SITE_NAME} — Best Hindi & Hinglish Shayari, Photo Card & 9:16 Reel Studio`,
  description:
    'Discover 2-line heart touching, love, sad, royal attitude & couple shayari in Hindi & Hinglish. Create HD WhatsApp status photo cards and 9:16 Instagram Reels free.',
  alternates: {
    canonical: CLEAN_SITE_URL,
  },
};

export default async function CleanHomePage() {
  const [categories, shayaris, gifts] = await Promise.all([
    getCategories(false),
    getShayaris({ isAdult: false, limit: 30 }),
    getProductsByCategory('new-year', 3),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: CLEAN_SITE_URL,
    description:
      'Interactive Hindi & Hinglish Shayari platform with instant 9:16 WhatsApp Status Reel & HD Photo Card Studio.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${CLEAN_SITE_URL}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-950/60 via-[#0a0d1d] to-amber-950/30 p-6 sm:p-10 shadow-xl">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300 border border-amber-400/25">
            {CLEAN_HOSTNAME} • Photo Card &amp; 9:16 Reel Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Hindi &amp; Hinglish Shayari —{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-indigo-300">
              Turn Words Into Reels
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            Switch between Devanagari (हिंदी) and Hinglish in one tap. Upload
            your own photo and download HD WhatsApp Status cards or 9:16
            Instagram Reels free.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href="/new-year-wishes-shayari-hindi"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/20 hover:opacity-95 transition"
            >
              🎆 New Year 2027 Shayari →
            </Link>
            <Link
              href="/birthday-wishes-wife-husband-hindi"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
            >
              🎂 Birthday Wishes
            </Link>
            <Link
              href="/gifts"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
            >
              🎁 Trending Gifts
            </Link>
          </div>
        </div>
      </section>

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '9957483000'}
        format="auto"
        minHeightClass="min-h-[90px]"
      />

      <ShayariFeed
        shayaris={shayaris}
        categories={categories}
        watermarkDomain={CLEAN_HOSTNAME}
        enableAds={true}
      />

      <GiftSuggestions heading="New Year & Trending Gift Ideas" products={gifts} />

      <AdBanner
        slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || '2047716749'}
        format="auto"
        minHeightClass="min-h-[90px]"
      />
    </div>
  );
}
