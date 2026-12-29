import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { ScriptProvider } from '@/components/ScriptContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AgeGateModal } from '@/components/AgeGateModal';
import { AdsterraBanner } from '@/components/AdsterraBanner';
import { SPICY_SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SPICY_SITE_URL),
  title: {
    default: 'Spicy Vibears (18+) — Naughty & Flirty Hindi Shayari',
    template: '%s | Spicy Vibears (18+)',
  },
  other: {
    rating: 'adult',
  },
};

export default function SpicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ScriptProvider>
      <div className="min-h-screen flex flex-col bg-[#16040e] bg-[radial-gradient(ellipse_at_top,_rgba(244,63,94,0.28),_transparent_52%),radial-gradient(ellipse_at_bottom_right,_rgba(251,191,36,0.12),_transparent_50%)]">
        <AgeGateModal />
        <Header brandName="SpicyShayari" isSpicy={true} />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 space-y-6">
          <AdsterraBanner variant="banner-320x50" />
          <Suspense fallback={<div className="py-12 text-center text-sm text-zinc-400">Loading...</div>}>
            {children}
          </Suspense>
        </main>
        <Footer isSpicy={true} />
        <AdsterraBanner variant="social-bar" />
      </div>
    </ScriptProvider>
  );
}
