import type { Metadata } from 'next';
import { getCategories, getShayaris } from '@/lib/data';
import { SPICY_HOSTNAME, SPICY_SITE_URL } from '@/lib/seo';
import { ShayariFeed } from '@/components/ShayariFeed';
import { AdsterraBanner } from '@/components/AdsterraBanner';

export const metadata: Metadata = {
  title: 'Spicy Vibears (18+) — Bold, Flirty & Double Meaning Shayari',
  description:
    'Strictly 18+ bold, witty, and flirty Hindi & Hinglish shayari with dark neon photo card & reel studio.',
  alternates: { canonical: SPICY_SITE_URL },
};

export default async function SpicyHomePage() {
  const [categories, shayaris] = await Promise.all([
    getCategories(true),
    getShayaris({ isAdult: true, limit: 30 }),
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
      </section>

      <ShayariFeed
        shayaris={shayaris}
        categories={categories}
        watermarkDomain={SPICY_HOSTNAME}
        enableAds={true}
        adNetwork="adsterra"
      />

      <AdsterraBanner variant="banner-300x250" />
    </div>
  );
}
