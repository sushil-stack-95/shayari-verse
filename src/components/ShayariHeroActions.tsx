'use client';

import React, { useState } from 'react';
import { Check, Copy, Heart, MessageCircle, Share2, Sparkles } from 'lucide-react';
import type { ShayariItem } from '@/lib/fallback-data';
import { useScript } from './ScriptContext';
import { CardReelStudio } from './CardReelStudio';
import { openWhatsAppChooser, ShareModal } from './ShareActions';

interface ShayariHeroActionsProps {
  shayari: ShayariItem;
  shayarisList?: ShayariItem[];
  watermarkDomain?: string;
}

export function ShayariHeroActions({
  shayari,
  shayarisList = [],
  watermarkDomain = 'shayari.vibears.in',
}: ShayariHeroActionsProps) {
  const { script, favorites, toggleFavorite } = useScript();
  const [copiedMode, setCopiedMode] = useState<'hindi' | 'hinglish' | null>(
    null
  );
  const [studioShayari, setStudioShayari] = useState<ShayariItem | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const isFav = favorites.includes(shayari.id);

  const handleCopy = async (mode: 'hindi' | 'hinglish') => {
    const text = mode === 'hindi' ? shayari.textHindi : shayari.textHinglish;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: shayari.id, action: 'copy' }),
      }).catch(() => {});
    } catch {
      // Ignore
    }
  };

  const trackShare = () => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: shayari.id, action: 'share' }),
    }).catch(() => {});
  };

  const activeText =
    script === 'hindi' ? shayari.textHindi : shayari.textHinglish;
  const shareUrl = `https://${watermarkDomain}/shayari/${shayari.slug}`;

  const handleWhatsApp = () => {
    const msg = `${activeText}\n\n— Read & make Reels on ${shareUrl}`;
    trackShare();
    openWhatsAppChooser(msg);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => setStudioShayari(shayari)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 hover:opacity-95 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Download Photo / Make Reel
        </button>

        <button
          type="button"
          onClick={() => handleCopy('hindi')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-white/15 transition cursor-pointer"
        >
          {copiedMode === 'hindi' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Copied हिंदी
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy हिंदी
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy('hinglish')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-white/15 transition cursor-pointer"
        >
          {copiedMode === 'hinglish' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Copied Hinglish
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Hinglish
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 transition cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </button>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-white/15 transition cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share More
        </button>

        <button
          type="button"
          onClick={() => toggleFavorite(shayari.id)}
          aria-label="Save to favorites"
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
            isFav
              ? 'bg-rose-500/25 text-rose-300'
              : 'bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
          {isFav ? 'Saved' : 'Save'}
        </button>
      </div>

      <CardReelStudio
        shayari={studioShayari}
        shayarisList={shayarisList.length > 0 ? shayarisList : [shayari]}
        onSelectShayari={setStudioShayari}
        onClose={() => setStudioShayari(null)}
        watermarkDomain={watermarkDomain}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        shayari={shayari}
        text={activeText}
        shareUrl={shareUrl}
        watermarkDomain={watermarkDomain}
        onTrackShare={trackShare}
      />
    </>
  );
}
