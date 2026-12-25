'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { LangCode } from '@/lib/languages';

export type ScriptMode = 'hindi' | 'hinglish';

interface ScriptContextValue {
  script: ScriptMode;
  setScript: (mode: ScriptMode) => void;
  toggleScript: () => void;
  lang: LangCode;
  setLang: (code: LangCode) => void;
  favorites: number[];
  toggleFavorite: (id: number) => void;
}

const ScriptContext = createContext<ScriptContextValue | null>(null);

const VALID_LANGS: LangCode[] = ['hi', 'en', 'pa', 'ur', 'mr', 'gu', 'bn'];

export function ScriptProvider({ children }: { children: React.ReactNode }) {
  const [script, setScript] = useState<ScriptMode>('hinglish');
  const [lang, setLangState] = useState<LangCode>('hi');
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    try {
      const savedScript = localStorage.getItem('vibears_script');
      if (savedScript === 'hindi' || savedScript === 'hinglish') {
        setScript(savedScript);
      }
      const savedLang = localStorage.getItem('vibears_lang') as LangCode | null;
      if (savedLang && VALID_LANGS.includes(savedLang)) {
        setLangState(savedLang);
      }
      const savedFavs = localStorage.getItem('vibears_favs');
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const updateScript = (mode: ScriptMode) => {
    setScript(mode);
    try {
      localStorage.setItem('vibears_script', mode);
    } catch {
      // Ignore
    }
  };

  const updateLang = (code: LangCode) => {
    setLangState(code);
    try {
      localStorage.setItem('vibears_lang', code);
    } catch {
      // Ignore
    }
  };

  const toggleScript = () => {
    updateScript(script === 'hindi' ? 'hinglish' : 'hindi');
  };

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem('vibears_favs', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  return (
    <ScriptContext.Provider
      value={{
        script,
        setScript: updateScript,
        toggleScript,
        lang,
        setLang: updateLang,
        favorites,
        toggleFavorite,
      }}
    >
      {children}
    </ScriptContext.Provider>
  );
}

export function useScript() {
  const ctx = useContext(ScriptContext);
  if (!ctx) {
    throw new Error('useScript must be used within ScriptProvider');
  }
  return ctx;
}
