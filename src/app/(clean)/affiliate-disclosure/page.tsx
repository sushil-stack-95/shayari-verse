import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Affiliate Disclosure',
  description:
    'Affiliate marketing disclosure for Vibears Shayari and curated gift/book recommendations.',
};

export default function AffiliateDisclosurePage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-10 text-sm text-zinc-300 leading-relaxed">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        Affiliate Disclosure
      </h1>

      <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 font-semibold text-emerald-200">
        As an Amazon Associate and affiliate partner, we earn from qualifying purchases.
      </p>

      <p>
        Some links to gifts, poetry books, and curated products on our website
        (including links routed through <code>/go/...</code>) are affiliate links.
        When you click on these links and make a purchase on partner platforms such
        as Amazon, Flipkart, or Meesho, we may earn a small commission at{' '}
        <strong className="text-white">no additional cost to you</strong>.
      </p>

      <p>
        We only recommend products and books that fit the mood and occasion of our
        shayari collections. Prices and availability shown as ranges (such as{' '}
        <em>Under ₹499</em>) are approximate and subject to change on the merchant
        website.
      </p>

      <div className="pt-2">
        <Link
          href="/gifts"
          className="inline-flex items-center rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 transition"
        >
          Browse Curated Gifts →
        </Link>
      </div>
    </article>
  );
}
