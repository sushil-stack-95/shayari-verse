'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PenLine, Search } from 'lucide-react';
import type { CategoryItem, ShayariItem } from '@/lib/fallback-data';
import { ShayariCard } from './ShayariCard';
import { CardReelStudio } from './CardReelStudio';
import { AdBanner } from './AdBanner';
import { AdsterraBanner } from './AdsterraBanner';
import { useScript } from './ScriptContext';
import type { LangCode } from '@/lib/languages';

interface ShayariFeedProps {
  shayaris: ShayariItem[];
  categories?: CategoryItem[];
  activeCategorySlug?: string;
  watermarkDomain?: string;
  enableAds?: boolean;
  adNetwork?: 'adsense' | 'adsterra';
  forcedLang?: LangCode;
}

export function ShayariFeed({
  shayaris,
  categories = [],
  activeCategorySlug,
  watermarkDomain = 'vibears.in',
  enableAds = false,
  adNetwork = 'adsense',
  forcedLang,
}: ShayariFeedProps) {
  const { favorites, lang } = useScript();
  const searchParams = useSearchParams();
  const activeLang = forcedLang || lang;
  const [liveTranslations, setLiveTranslations] = useState<
    Record<string, Record<number, { text: string; romanText?: string }>>
  >({});
  const translatingRef = useRef<Set<string>>(new Set());
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState<'latest' | 'trending'>('latest');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);
  const [studioShayari, setStudioShayari] = useState<ShayariItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = shayaris.filter((item) => {
      if (onlyFavorites && !favorites.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.textHindi.toLowerCase().includes(q) ||
        item.textHinglish.toLowerCase().includes(q) ||
        item.mood.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'trending') {
      return [...list].sort(
        (a, b) =>
          b.viewsCount + b.sharesCount * 3 - (a.viewsCount + a.sharesCount * 3)
      );
    }
    return list;
  }, [favorites, onlyFavorites, query, shayaris, sortBy]);

  useEffect(() => {
    if (activeLang === 'hi') return;
    const visible = filtered.slice(0, visibleCount);
    const missingIds = visible
      .filter(
        (item) =>
          item.id > 0 &&
          !item.translations?.[activeLang]?.text &&
          !liveTranslations[activeLang]?.[item.id]?.text &&
          !translatingRef.current.has(`${activeLang}:${item.id}`)
      )
      .map((item) => item.id)
      .slice(0, 20);

    if (missingIds.length === 0) return;

    for (const id of missingIds) {
      translatingRef.current.add(`${activeLang}:${id}`);
    }

    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shayariIds: missingIds, lang: activeLang }),
    })
      .then((r) => r.json())
      .then((data: { translations?: Record<number, { text: string; romanText?: string }> }) => {
        if (data.translations && Object.keys(data.translations).length > 0) {
          setLiveTranslations((prev) => ({
            ...prev,
            [activeLang]: {
              ...(prev[activeLang] || {}),
              ...data.translations,
            },
          }));
        }
      })
      .catch(() => {});
  }, [activeLang, filtered, liveTranslations, visibleCount]);

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition border ${
              !activeCategorySlug
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
            }`}
          >
            All Shayari
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition border ${
                activeCategorySlug === cat.slug
                  ? 'bg-rose-500 text-white border-rose-500'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {/* Search & Favorites Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Hindi, Hinglish or mood..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setStudioShayari({
                id: -1,
                slug: 'custom-shayari',
                textHindi: 'अपनी शायरी यहाँ लिखें...',
                textHinglish: 'Apni shayari yahan likhein...',
                lineCount: 2,
                mood: 'Custom',
                categorySlug: activeCategorySlug || '2-line-heart-touching-shayari',
                isAdult: watermarkDomain.includes('spicy'),
                defaultBgUrl: watermarkDomain.includes('spicy')
                  ? '/bg/spicy-velvet.jpg'
                  : '/bg/love-couple.jpg',
                viewsCount: 0,
                sharesCount: 0,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-500/20 hover:opacity-95 transition cursor-pointer"
          >
            <PenLine className="w-3.5 h-3.5" />
            Write Your Own
          </button>

          <button
            type="button"
            onClick={() =>
              setSortBy((s) => (s === 'latest' ? 'trending' : 'latest'))
            }
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border transition cursor-pointer ${
              sortBy === 'trending'
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            {sortBy === 'trending' ? '🔥 Trending' : 'Latest'}
          </button>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold border transition cursor-pointer ${
              onlyFavorites
                ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            {onlyFavorites ? 'Showing Saved Only' : `Saved (${favorites.length})`}
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center text-sm text-zinc-400">
          No shayari matched your filter. Try clearing your search.
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-xs text-zinc-400">
            Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} shayaris
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.slice(0, visibleCount).map((item, idx) => (
              <React.Fragment key={item.id}>
                <ShayariCard
                  shayari={item}
                  onOpenStudio={setStudioShayari}
                  watermarkDomain={watermarkDomain}
                  forcedLang={forcedLang}
                  extraTranslation={liveTranslations[activeLang]?.[item.id]}
                />
                {enableAds &&
                  adNetwork === 'adsense' &&
                  (idx + 1) % 6 === 0 &&
                  idx < 18 && (
                    <div className="md:col-span-2">
                      <AdBanner
                        slotId={
                          process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED ||
                          '8822696430'
                        }
                        format="auto"
                        minHeightClass="min-h-[100px]"
                      />
                    </div>
                  )}
                {enableAds &&
                  adNetwork === 'adsterra' &&
                  idx === 5 && (
                    <div className="md:col-span-2">
                      <AdsterraBanner variant="native" />
                    </div>
                  )}
              </React.Fragment>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 20)}
                className="rounded-xl border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
              >
                Load More ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      <CardReelStudio
        shayari={
          studioShayari && liveTranslations[activeLang]?.[studioShayari.id]
            ? {
                ...studioShayari,
                translations: {
                  ...studioShayari.translations,
                  [activeLang]: liveTranslations[activeLang][studioShayari.id],
                },
              }
            : studioShayari
        }
        shayarisList={filtered}
        onSelectShayari={setStudioShayari}
        onClose={() => setStudioShayari(null)}
        watermarkDomain={watermarkDomain}
      />
    </div>
  );
}
