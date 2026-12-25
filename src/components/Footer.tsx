'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CLEAN_HOSTNAME,
  CLEAN_SITE_URL,
  SPICY_HOSTNAME,
  SPICY_SITE_URL,
} from '@/lib/seo';
import { isCapacitorApp } from '@/lib/native-bridge';
import { PageViewsBadge } from './PageViewsBadge';

export function Footer({ isSpicy = false }: { isSpicy?: boolean }) {
  const [inApp, setInApp] = useState(false);
  const [spicyEnabled, setSpicyEnabled] = useState(
    process.env.NEXT_PUBLIC_HIDE_SPICY_LINK !== 'true'
  );

  useEffect(() => {
    setInApp(isCapacitorApp());
    if (!isSpicy) {
      fetch('/api/settings')
        .then((r) => r.json())
        .then((data: { showSpicyLink?: boolean }) => {
          if (typeof data.showSpicyLink === 'boolean') {
            setSpicyEnabled(data.showSpicyLink);
          }
        })
        .catch(() => {});
    }
  }, [isSpicy]);

  const showSpicyLink = !inApp && spicyEnabled;

  return (
    <footer className="mt-auto border-t border-white/10 bg-black/40 py-8 text-xs text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            © 2026 {isSpicy ? `${SPICY_HOSTNAME} (18+)` : CLEAN_HOSTNAME} — Hindi &amp; Hinglish Shayari, Photo Card &amp; Reel Studio.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <PageViewsBadge />
            {!isSpicy ? (
              <nav className="flex flex-wrap items-center gap-4">
                <Link href="/gifts" className="hover:text-white transition">
                  Gifts
                </Link>
                <Link href="/affiliate-disclosure" className="hover:text-white transition">
                  Affiliate Disclosure
                </Link>
                <Link href="/privacy-policy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="hover:text-white transition">
                  Terms
                </Link>
                <Link href="/contact" className="hover:text-white transition">
                  Contact
                </Link>
                {showSpicyLink && (
                  <a
                    href={SPICY_SITE_URL}
                    rel="nofollow noopener noreferrer"
                    className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    🔥 18+ Spicy
                  </a>
                )}
              </nav>
            ) : (
              <nav className="flex flex-wrap items-center gap-4">
                <Link href="/gifts" className="hover:text-white transition">
                  Gifts
                </Link>
                <Link href="/affiliate-disclosure" className="hover:text-white transition">
                  Disclosure
                </Link>
                <a
                  href={CLEAN_SITE_URL}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200 hover:bg-white/10 transition"
                >
                  ← Clean Shayari
                </a>
              </nav>
            )}
          </div>
        </div>
        <p className="text-center sm:text-left text-[11px] text-zinc-500">
          As an Amazon Associate and affiliate partner, we earn from qualifying purchases.
        </p>
      </div>
    </footer>
  );
}
