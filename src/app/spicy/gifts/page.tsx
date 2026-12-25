import type { Metadata } from 'next';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getAllActiveProducts } from '@/lib/affiliates';

export const metadata: Metadata = {
  title: 'Curated Couple Gifts & Picks',
  description:
    'Apne partner aur special nights ke liye curated couple gifts, perfumes, aur romantic surprises chunein.',
};

export default async function SpicyGiftsPage() {
  const products = await getAllActiveProducts();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl border border-rose-500/20 bg-white/[0.03] p-6 sm:p-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
          Couple &amp; Date Night Picks
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Curated Gifts &amp; Surprises
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl">
          Apne partner aur special occasions ke liye best gifts aur romantic keepsakes chunein.
        </p>
      </section>

      <GiftSuggestions heading="Trending Picks" products={products} />
    </div>
  );
}
