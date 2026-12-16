import React from 'react';
import Link from 'next/link';
import { CLEAN_HOSTNAME, SPICY_HOSTNAME } from '@/lib/seo';
import { PageViewsBadge } from './PageViewsBadge';

export function Footer({ isSpicy = false }: { isSpicy?: boolean }) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-black/40 py-8 text-xs text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4">
        <p>
          © 2026 {isSpicy ? `${SPICY_HOSTNAME} (18+)` : CLEAN_HOSTNAME} — Hindi &amp; Hinglish Shayari, Photo Card &amp; Reel Studio.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <PageViewsBadge />
          {!isSpicy && (
            <nav className="flex flex-wrap items-center gap-4">
              <Link href="/privacy-policy" className="hover:text-white transition">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white transition">
                Terms
              </Link>
              <Link href="/contact" className="hover:text-white transition">
                Contact
              </Link>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
