'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Heart, MessageCircle, Share2, Sparkles, Languages } from 'lucide-react';
import type { ShayariItem } from '@/lib/fallback-data';
import { useScript, type ScriptMode } from './ScriptContext';
import { openWhatsAppChooser, ShareModal } from './ShareActions';
import { getLanguageMeta, getShayariTextForLang } from '@/lib/languages';

interface ShayariCardProps {
  shayari: ShayariItem;
  onOpenStudio: (shayari: ShayariItem) => void;
  watermarkDomain?: string;
  forcedLang?: import('@/lib/languages').LangCode;
  extraTranslation?: { text: string; romanText?: string };
}

export function ShayariCard({
  shayari,
  onOpenStudio,
  watermarkDomain = 'vibears.in',
  forcedLang,
  extraTranslation,
}: ShayariCardProps) {
  const { script, lang, favorites, toggleFavorite } = useScript();
  const [localScript, setLocalScript] = useState<ScriptMode | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const effectiveLang = forcedLang || lang;
  const activeScript = localScript ?? script;
  const mergedShayari = extraTranslation
    ? {
        ...shayari,
        translations: {
          ...shayari.translations,
          [effectiveLang]: extraTranslation,
        },
      }
    : shayari;
  const text = localScript
    ? activeScript === 'hindi'
      ? shayari.textHindi
      : shayari.textHinglish
    : getShayariTextForLang(mergedShayari, effectiveLang, activeScript);
  const langMeta = getLanguageMeta(localScript ? 'hi' : effectiveLang);
  const isFav = favorites.includes(shayari.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: shayari.id, action: 'copy' }),
      }).catch(() => {});
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const trackShare = () => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: shayari.id, action: 'share' }),
    }).catch(() => {});
  };

  const shareUrl = `https://${watermarkDomain}/shayari/${shayari.slug}`;

  const handleWhatsApp = () => {
    const msg = `${text}\n\n— Read & make Reels on ${shareUrl}`;
    trackShare();
    openWhatsAppChooser(msg);
  };

  const isSpicyCard = watermarkDomain.includes('spicy');

  return (
    <article
      className={`card-3d group relative flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-md ${
        isSpicyCard
          ? 'border-rose-400/20 bg-gradient-to-br from-rose-950/35 via-[#180611]/85 to-[#0d0309]/95 hover:border-rose-400/50'
          : 'border-white/10 bg-gradient-to-br from-white/[0.05] via-white/[0.025] to-black/40 hover:border-rose-500/40'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="inline-flex items-center rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300 border border-rose-500/20">
          {shayari.mood}
        </span>

        <button
          type="button"
          onClick={() =>
            setLocalScript(activeScript === 'hindi' ? 'hinglish' : 'hindi')
          }
          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10 transition cursor-pointer"
          title="Switch Hindi / Hinglish"
        >
          <Languages className="w-3.5 h-3.5 text-rose-400" />
          {activeScript === 'hindi' ? 'हिंदी' : 'Hinglish'}
        </button>
      </div>

      <Link href={`/shayari/${shayari.slug}`} className="block mb-5">
        <p
          dir={langMeta.dir}
          className="whitespace-pre-line text-lg sm:text-xl leading-relaxed font-semibold text-zinc-100 group-hover:text-white transition"
        >
          {text}
        </p>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            title="Share on Telegram, Facebook, X & More"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(shayari.id)}
            aria-label="Save to favorites"
            className={`inline-flex items-center justify-center rounded-xl p-1.5 transition cursor-pointer ${
              isFav
                ? 'bg-rose-500/20 text-rose-400'
                : 'bg-white/5 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenStudio(shayari)}
          className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Photo / Reel
        </button>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        shayari={shayari}
        text={text}
        shareUrl={shareUrl}
        watermarkDomain={watermarkDomain}
        onTrackShare={trackShare}
      />
    </article>
  );
}
