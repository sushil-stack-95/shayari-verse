import Link from 'next/link';
import type { AffiliateProduct } from '@/lib/affiliates';

export default function GiftSuggestions({
  heading = 'Is shayari ke saath unhe yeh gift bhejein',
  products,
}: {
  heading?: string;
  products: AffiliateProduct[];
}) {
  if (!products?.length) return null;

  return (
    <section className="my-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">
          🎁 {heading}
        </h3>
        <Link
          className="text-xs font-medium text-rose-400 hover:underline shrink-0"
          href="/gifts"
        >
          Sabhi gifts dekhein →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((item) => (
          <a
            key={item.id}
            href={`/go/${item.slug}`}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-black/40 transition hover:border-rose-500/40 hover:bg-white/[0.04]"
          >
            <div className="aspect-square w-full overflow-hidden bg-zinc-900">
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>

            <div className="flex flex-1 flex-col p-3">
              <p className="line-clamp-2 text-xs font-semibold text-zinc-100 leading-snug">
                {item.title}
              </p>
              {item.price_label && (
                <span className="mt-1.5 text-[11px] font-semibold text-emerald-400">
                  {item.price_label}
                </span>
              )}
              <span className="mt-auto pt-2 text-[11px] font-semibold text-rose-400 group-hover:underline">
                {item.cta_text} →
              </span>
            </div>
          </a>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-zinc-400">
        Disclosure: Is link se kharidne par humein bina aapke extra cost ke chhota sa affiliate commission mil sakta hai.{' '}
        <Link href="/affiliate-disclosure" className="underline hover:text-zinc-200">
          Learn more
        </Link>
      </p>
    </section>
  );
}
