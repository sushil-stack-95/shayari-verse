import React, { Suspense } from 'react';
import Script from 'next/script';
import { ScriptProvider } from '@/components/ScriptContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { NativeAppInit } from '@/components/NativeAppInit';

export default function CleanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ScriptProvider>
      <Script
        id="google-adsense-auto"
        async
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4092338212854824"
        crossOrigin="anonymous"
      />
      <NativeAppInit />
      <div className="min-h-screen flex flex-col bg-[#060813] bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.18),_transparent_55%)]">
        <Header brandName="Vibears" isSpicy={false} />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
          <Suspense fallback={<div className="py-12 text-center text-sm text-zinc-400">Loading...</div>}>
            {children}
          </Suspense>
        </main>
        <Footer isSpicy={false} />
      </div>
    </ScriptProvider>
  );
}
