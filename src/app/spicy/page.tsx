import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategories, getShayaris } from '@/lib/data';
import { SPICY_HOSTNAME, SPICY_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { AdsterraBanner } from '@/components/AdsterraBanner';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getProductsByCategory } from '@/lib/affiliates';

export const metadata: Metadata = {
  title: 'Spicy Vibears (18+) — Bold, Flirty & Double Meaning Shayari',
  description:
    'Strictly 18+ bold, witty, and flirty Hindi & Hinglish shayari with dark neon photo card & reel studio.',
  alternates: { canonical: SPICY_SITE_URL },
};

export default async function SpicyHomePage() {
  const [categories, shayaris, gifts] = await Promise.all([
    getCategories(true),
    getShayaris({ isAdult: true, limit: 30 }),
    getProductsByCategory('love', 3),
  ]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-red-500/35 bg-gradient-to-br from-red-950/70 via-[#1a0510] to-fuchsia-950/40 p-6 sm:p-10 space-y-3 shadow-2xl shadow-red-950/40">
        <span className="inline-flex rounded-full bg-red-500/25 px-3 py-1 text-xs font-bold text-red-200 border border-red-500/40">
          🔥 18+ Adults Only • {SPICY_HOSTNAME}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Bold, Flirty &amp;{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-fuchsia-400">
            Naughty Shayari (18+)
          </span>
        </h1>
        <p className="text-sm sm:text-base text-rose-100/80 max-w-2xl">
          Witty, double-meaning, and late-night romantic shayari in Hindi &amp;
          Hinglish. Strictly for adults aged 18+.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-2">
          <Link
            href="/spicy-new-year-wishes-18-plus"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-500 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-red-500/25 hover:opacity-95 transition"
          >
            🔥 Spicy New Year 2027 (18+) →
          </Link>
          <Link
            href="/gifts"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
          >
            🎁 Couple Gifts
          </Link>
        </div>
      </section>

      <ShayariFeed
        shayaris={shayaris}
        categories={categories}
        watermarkDomain={SPICY_HOSTNAME}
        enableAds={true}
        adNetwork="adsterra"
      />

      <GiftSuggestions heading="Couple & Date Night Gift Ideas" products={gifts} />

      <AdsterraBanner variant="banner-300x250" />
    </div>
  );
}
