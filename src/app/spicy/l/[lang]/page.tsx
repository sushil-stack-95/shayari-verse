import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategories, getShayaris } from '@/lib/data';
import { SPICY_HOSTNAME, SPICY_SITE_URL } from '@/lib/seo';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '@/lib/languages';
import { ShayariFeed } from '@/components/ShayariFeed';

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const meta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
  if (!meta) return { title: 'Language Not Found' };

  return {
    title: `${meta.label} 18+ Spicy Shayari`,
    description: meta.seoDesc,
    alternates: { canonical: `${SPICY_SITE_URL}/l/${meta.code}` },
  };
}

export default async function SpicyLanguagePage({ params }: Props) {
  const { lang } = await params;
  const valid = SUPPORTED_LANGUAGES.some((l) => l.code === lang);
  if (!valid) notFound();

  const meta = getLanguageMeta(lang);
  const [categories, shayaris] = await Promise.all([
    getCategories(true),
    getShayaris({ isAdult: true, limit: 60 }),
  ]);

  const translated = shayaris.filter(
    (s) => lang === 'hi' || Boolean(s.translations?.[lang]?.text)
  );
  const displayList = translated.length > 0 ? translated : shayaris.slice(0, 30);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-rose-500/20 bg-white/[0.03] p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {SUPPORTED_LANGUAGES.map((l) => (
            <Link
              key={l.code}
              href={l.code === 'hi' ? '/' : `/l/${l.code}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                l.code === lang
                  ? 'border-rose-500 bg-rose-500 text-white'
                  : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              {l.nativeLabel}
            </Link>
          ))}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          {meta.nativeLabel} — 18+ Spicy Shayari
        </h1>
        <p className="text-sm text-zinc-300 max-w-2xl">{meta.seoDesc}</p>
      </section>

      <ShayariFeed
        shayaris={displayList}
        categories={categories}
        watermarkDomain={SPICY_HOSTNAME}
        enableAds={true}
        adNetwork="adsterra"
      />
    </div>
  );
}
