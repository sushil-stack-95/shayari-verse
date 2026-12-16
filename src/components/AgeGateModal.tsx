'use client';

import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { CLEAN_SITE_URL } from '@/lib/seo';

export function AgeGateModal() {
  const [verified, setVerified] = useState(true);

  useEffect(() => {
    try {
      const ok = localStorage.getItem('vibears_18plus_verified');
      if (ok !== 'true') setVerified(false);
    } catch {
      setVerified(false);
    }
  }, []);

  if (verified) return null;

  const handleConfirm = () => {
    try {
      localStorage.setItem('vibears_18plus_verified', 'true');
    } catch {
      // Ignore
    }
    setVerified(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg">
      <div className="w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#0d0d14] p-6 text-center space-y-4 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-extrabold text-white">18+ Adults Only</h2>
        <p className="text-sm text-zinc-300 leading-relaxed">
          This section contains bold, flirty, and double-meaning 18+ shayari.
          Please confirm you are 18 years or older to continue.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white cursor-pointer hover:opacity-95"
          >
            Yes, I am 18+
          </button>
          <a
            href={CLEAN_SITE_URL}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/10"
          >
            Exit to Clean Site
          </a>
        </div>
      </div>
    </div>
  );
}
