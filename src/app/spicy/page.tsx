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
      <section className="hero-3d rounded-3xl border border-rose-400/30 bg-gradient-to-br from-rose-950/75 via-[#1d0614] to-amber-950/30 p-6 sm:p-10 space-y-3">
        <span className="inline-flex rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200 border border-rose-400/40">
          🌹 18+ Romantic &amp; Spicy • {SPICY_HOSTNAME}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Romantic, Flirty &amp;{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-pink-300 to-amber-200">
            Intimate Shayari (18+)
          </span>
        </h1>
        <p className="text-sm sm:text-base text-rose-100/85 max-w-2xl">
          Passionate, teasing, and late-night romantic shayari in Hindi &amp;
          Hinglish. Velvet mood cards &amp; 10s Reels — strictly for adults 18+.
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
