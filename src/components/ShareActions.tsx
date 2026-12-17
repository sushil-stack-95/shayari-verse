'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Image as ImageIcon, Share2, X } from 'lucide-react';
import type { ShayariItem } from '@/lib/fallback-data';
import { generateShayariCardPngFile } from '@/lib/card-themes';
import { shareImageWithText } from '@/lib/native-bridge';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  shayari: ShayariItem;
  text: string;
  shareUrl: string;
  watermarkDomain: string;
  onTrackShare: () => void;
}

export function openWhatsAppChooser(msg: string) {
  const encoded = encodeURIComponent(msg);
  const isMobile =
    typeof navigator !== 'undefined' &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile) {
    window.location.href = `whatsapp://send?text=${encoded}`;
  } else {
    window.open(
      `https://wa.me/?text=${encoded}`,
      '_blank',
      'noopener,noreferrer'
    );
  }
}

export function ShareModal({
  open,
  onClose,
  shayari,
  text,
  shareUrl,
  watermarkDomain,
  onTrackShare,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [sharingImage, setSharingImage] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  const fullMessage = `${text}\n\n— Read & make Reels on ${shareUrl}`;

  const handleShareImageAndLink = async () => {
    setSharingImage(true);
    try {
      const file = await generateShayariCardPngFile(
        shayari,
        text,
        watermarkDomain
      );

      if (file && (await shareImageWithText(file, text, shareUrl))) {
        onTrackShare();
        onClose();
        return;
      }

      // Desktop fallback: download PNG image + copy link
      if (file) {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${shayari.slug}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
      }
      await navigator.clipboard?.writeText(fullMessage).catch(() => {});
      onTrackShare();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // User cancelled share sheet
    } finally {
      setSharingImage(false);
    }
  };

  const handleNativeTextShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Vibears Shayari',
          text,
          url: shareUrl,
        });
        onTrackShare();
        onClose();
      } catch {
        // User cancelled
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      onTrackShare();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const platforms = [
    {
      name: 'WhatsApp (Text + Link Preview)',
      color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      onClick: () => {
        onTrackShare();
        openWhatsAppChooser(fullMessage);
      },
    },
    {
      name: 'Telegram',
      color: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
      onClick: () => {
        onTrackShare();
        window.open(
          `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
          '_blank',
          'noopener,noreferrer'
        );
      },
    },
    {
      name: 'Facebook',
      color: 'bg-blue-600/20 text-blue-300 border-blue-500/30',
      onClick: () => {
        onTrackShare();
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(text)}`,
          '_blank',
          'noopener,noreferrer'
        );
      },
    },
    {
      name: 'X (Twitter)',
      color: 'bg-zinc-500/20 text-zinc-200 border-white/15',
      onClick: () => {
        onTrackShare();
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
          '_blank',
          'noopener,noreferrer'
        );
      },
    },
  ];

  const hasNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#0d0d14] p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-bold text-white">Share Shayari</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={handleShareImageAndLink}
            disabled={sharingImage}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-500/25 cursor-pointer hover:opacity-95 disabled:opacity-60"
          >
            <ImageIcon className="w-4 h-4" />
            {sharingImage
              ? 'Preparing Full Card Image...'
              : 'Send Full Image + Link (ShareChat Style)'}
          </button>

          {hasNativeShare && (
            <button
              type="button"
              onClick={handleNativeTextShare}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-100 cursor-pointer hover:bg-white/10"
            >
              <Share2 className="w-4 h-4 text-rose-400" />
              All Apps (Link Preview)
            </button>
          )}

          {platforms.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={p.onClick}
              className={`flex items-center justify-center rounded-xl border px-4 py-2.5 text-xs font-semibold transition cursor-pointer hover:opacity-90 ${p.color}`}
            >
              {p.name}
            </button>
          ))}

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Image / Text &amp; Link Ready!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Text + Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
