'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Gift, Languages, Sparkles, X } from 'lucide-react';
import { useScript } from './ScriptContext';
import type { AffiliateProduct } from '@/lib/affiliates';
import { SUPPORTED_LANGUAGES, type LangCode } from '@/lib/languages';

interface HeaderProps {
  brandName?: string;
  isSpicy?: boolean;
}

const MOOD_TABS = [
  { id: 'all', label: 'All' },
  { id: 'love', label: 'Love ❤️' },
  { id: 'birthday', label: 'Birthday 🎂' },
  { id: 'bhakti', label: 'Pooja 🪔' },
  { id: 'deals', label: 'Cards 💳' },
  { id: 'friendship', label: 'Fashion 👕' },
] as const;

export function Header({
  brandName = 'Vibears',
  isSpicy = false,
}: HeaderProps) {
  const { script, setScript, lang, setLang, favorites } = useScript();
  const [products, setProducts] = useState<AffiliateProduct[]>([]);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeMood, setActiveMood] = useState<string>('all');

  useEffect(() => {
    fetch('/api/affiliates')
      .then((r) => r.json())
      .then((data: { products?: AffiliateProduct[] }) => {
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (products.length <= 1) return;
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % products.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [products.length]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const activeOffer = products[tickerIdx] || null;
  const filteredProducts = useMemo(() => {
    if (activeMood === 'all') return products;
    return products.filter((p) => p.category === activeMood);
  }, [activeMood, products]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isSpicy
            ? 'border-rose-400/25 bg-[#180511]/85'
            : 'border-indigo-400/15 bg-[#060813]/85'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-lg ${
                isSpicy
                  ? 'bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 shadow-rose-500/35'
                  : 'bg-gradient-to-br from-indigo-500 to-amber-500 shadow-indigo-500/25'
              }`}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              {brandName}
              <span className={isSpicy ? 'text-red-400' : 'text-amber-400'}>
                .in
              </span>
            </span>
            {isSpicy && (
              <span className="hidden xs:inline-flex ml-1 rounded-full bg-red-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-200 border border-red-500/40">
                18+
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 shadow-sm shadow-emerald-500/15 hover:bg-emerald-500/25 transition cursor-pointer"
            >
              <Gift className="h-3.5 w-3.5 text-emerald-400" />
              <span>Gifts</span>
              <span className="hidden md:inline-block rounded-full bg-emerald-400/20 px-1.5 py-0.2 text-[10px] text-emerald-200">
                Deals
              </span>
            </button>

            <span className="hidden sm:inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-400">
              Saved: {favorites.length}
            </span>

            <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-zinc-100">
              <Languages className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <select
                aria-label="Select language"
                value={lang === 'hi' ? `hi-${script}` : lang}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'hi-hindi') {
                    setLang('hi');
                    setScript('hindi');
                  } else if (val === 'hi-hinglish') {
                    setLang('hi');
                    setScript('hinglish');
                  } else {
                    setLang(val as LangCode);
                  }
                }}
                className="bg-transparent text-xs font-semibold text-zinc-100 focus:outline-none cursor-pointer pr-1"
              >
                <option value="hi-hindi" className="bg-[#0d0d14] text-white">
                  हिंदी (Devanagari)
                </option>
                <option value="hi-hinglish" className="bg-[#0d0d14] text-white">
                  Hinglish (Roman)
                </option>
                {SUPPORTED_LANGUAGES.filter((l) => l.code !== 'hi').map((l) => (
                  <option
                    key={l.code}
                    value={l.code}
                    className="bg-[#0d0d14] text-white"
                  >
                    {l.nativeLabel} ({l.label})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Slim 28px Rotating Deal Strip */}
        {activeOffer && (
          <div
            className={`border-t px-4 py-1 text-[11px] ${
              isSpicy
                ? 'border-red-500/20 bg-gradient-to-r from-rose-950/80 via-[#1b0610] to-fuchsia-950/80'
                : 'border-white/10 bg-gradient-to-r from-indigo-950/70 via-[#0d1224] to-rose-950/70'
            }`}
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <a
                href={`/go/${activeOffer.slug}`}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="flex items-center gap-2 min-w-0 text-zinc-200 hover:text-white transition"
              >
                <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  {activeOffer.price_label || 'Gift Deal'}
                </span>
                <span className="truncate font-medium">
                  🎁 {activeOffer.title}
                </span>
                <span className="shrink-0 font-bold text-rose-300 hover:underline inline-flex items-center gap-0.5">
                  Shop Now <ExternalLink className="h-2.5 w-2.5" />
                </span>
              </a>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="hidden sm:inline-block shrink-0 text-[10px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
              >
                All Gifts →
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Instant Quick-Gift Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 pt-16 sm:pt-20"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0e0f18] p-5 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  🎁 Quick Gift &amp; Deals Finder
                </h2>
                <p className="text-xs text-zinc-400">
                  Direct verified links — 1 click me offer check karein
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
                aria-label="Close gifts drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MOOD_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMood(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition cursor-pointer ${
                    activeMood === tab.id
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredProducts.map((item) => (
                <a
                  key={item.id}
                  href={`/go/${item.slug}`}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 hover:border-emerald-400/40 hover:bg-white/[0.06] transition"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-14 w-14 rounded-xl object-cover shrink-0 bg-zinc-900"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      {item.price_label && (
                        <span className="text-[11px] font-semibold text-emerald-400">
                          {item.price_label}
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-rose-400">
                        {item.cta_text} →
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-zinc-400">
              <span>Affiliate partner links</span>
              <Link
                href="/gifts"
                onClick={() => setDrawerOpen(false)}
                className="font-semibold text-emerald-400 hover:underline"
              >
                Open Full Gift Store →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
