'use client';

import React from 'react';
import Link from 'next/link';
import { Languages, Sparkles } from 'lucide-react';
import { useScript } from './ScriptContext';

interface HeaderProps {
  brandName?: string;
  isSpicy?: boolean;
}

export function Header({
  brandName = 'Vibears',
  isSpicy = false,
}: HeaderProps) {
  const { script, toggleScript, favorites } = useScript();

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
        isSpicy
          ? 'border-red-500/25 bg-[#14040a]/85'
          : 'border-indigo-400/15 bg-[#060813]/85'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-lg ${
              isSpicy
                ? 'bg-gradient-to-br from-red-500 to-fuchsia-600 shadow-red-500/30'
                : 'bg-gradient-to-br from-indigo-500 to-amber-500 shadow-indigo-500/25'
            }`}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">
            {brandName}
            <span className={isSpicy ? 'text-red-400' : 'text-amber-400'}>
              .in
            </span>
          </span>
          {isSpicy && (
            <span className="ml-1 rounded-full bg-red-500/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-200 border border-red-500/40">
              18+ Spicy
            </span>
          )}
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-400">
            Saved: {favorites.length}
          </span>
          <button
            type="button"
            onClick={toggleScript}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-white/10 transition cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 text-rose-400" />
            {script === 'hindi' ? 'हिंदी (Devanagari)' : 'Hinglish (Roman)'}
          </button>
        </div>
      </div>
    </header>
  );
}
