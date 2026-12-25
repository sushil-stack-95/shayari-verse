import type { Metadata } from 'next';
import GiftSuggestions from '@/components/GiftSuggestions';
import { getAllActiveProducts } from '@/lib/affiliates';

export const metadata: Metadata = {
  title: 'Curated Shayari Gifts & Poetry Books',
  description:
    'Apne mood aur occasion ke hisaab se best birthday gifts, romantic surprises, aur Hindi/Urdu shayari books chunein.',
};

export default async function GiftsPage() {
  const products = await getAllActiveProducts();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
          Gift &amp; Book Store
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Curated Shayari Gifts &amp; Books
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl">
          Apne mood aur occasion ke hisaab se best gift aur poetry books chunein.
        </p>
      </section>

      <GiftSuggestions heading="Trending Picks" products={products} />
    </div>
  );
}
