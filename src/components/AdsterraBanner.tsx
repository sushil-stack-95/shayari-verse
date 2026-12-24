'use client';

import React, { useEffect, useRef, useState } from 'react';
import { isCapacitorApp } from '@/lib/native-bridge';

type AdsterraVariant = 'native' | 'banner-320x50' | 'banner-300x250' | 'social-bar';

interface AdsterraBannerProps {
  variant: AdsterraVariant;
  className?: string;
}

const NATIVE_KEY = 'e19dac97241285e429ea48190867b37d';
const SOCIAL_BAR_SRC = 'https://bicea.org/14/3cd96d919950a68ade15246eb6b3aa01';

const BANNER_CONFIG: Record<
  Exclude<AdsterraVariant, 'native' | 'social-bar'>,
  { key: string; width: number; height: number; src: string }
> = {
  'banner-320x50': {
    key: '6d567946269d7a73a9775adff036ea3b',
    width: 320,
    height: 50,
    src: 'https://bicea.org/22/6d567946269d7a73a9775adff036ea3b',
  },
  'banner-300x250': {
    key: 'b3f7e0eeba57dd7cc4b805b63acd6a92',
    width: 300,
    height: 250,
    src: 'https://bicea.org/22/b3f7e0eeba57dd7cc4b805b63acd6a92',
  },
};

// Serialize window.atOptions assignments so concurrent banners don't clobber each other
let bannerQueue: Promise<void> = Promise.resolve();

export function AdsterraBanner({ variant, className = '' }: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inApp, setInApp] = useState(true);

  useEffect(() => {
    setInApp(isCapacitorApp());
  }, []);

  useEffect(() => {
    if (inApp) return;

    if (variant === 'social-bar') {
      const existing = document.querySelector(`script[src="${SOCIAL_BAR_SRC}"]`);
      if (existing) return;
      const script = document.createElement('script');
      script.setAttribute('data-cfasync', 'false');
      script.src = SOCIAL_BAR_SRC;
      document.body.appendChild(script);
      return;
    }

    const host = containerRef.current;
    if (!host) return;

    if (variant === 'native') {
      if (host.dataset.loaded === '1') return;
      host.dataset.loaded = '1';

      const targetDiv = document.createElement('div');
      targetDiv.id = `container-${NATIVE_KEY}`;
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.src = `https://bicea.org/21/${NATIVE_KEY}`;
      host.appendChild(targetDiv);
      host.appendChild(script);
      return;
    }

    const cfg = BANNER_CONFIG[variant];
    let cancelled = false;

    bannerQueue = bannerQueue.then(
      () =>
        new Promise<void>((resolve) => {
          if (cancelled || !host || host.dataset.loaded === '1') {
            resolve();
            return;
          }
          host.dataset.loaded = '1';

          (window as unknown as { atOptions?: Record<string, unknown> }).atOptions = {
            key: cfg.key,
            format: 'iframe',
            height: cfg.height,
            width: cfg.width,
            params: {},
          };

          const script = document.createElement('script');
          script.setAttribute('data-cfasync', 'false');
          script.src = cfg.src;
          script.onload = () => resolve();
          script.onerror = () => resolve();
          host.appendChild(script);
          // Fallback resolve in case onload doesn't fire
          setTimeout(resolve, 1500);
        })
    );

    return () => {
      cancelled = true;
    };
  }, [inApp, variant]);

  if (inApp) return null;

  if (variant === 'social-bar') return null;

  if (variant === 'native') {
    return (
      <div
        ref={containerRef}
        className={`w-full overflow-hidden rounded-2xl border border-rose-500/15 bg-white/[0.02] p-2 min-h-[100px] flex items-center justify-center ${className}`}
      />
    );
  }

  const cfg = BANNER_CONFIG[variant];
  return (
    <div className={`w-full flex items-center justify-center ${className}`}>
      <div
        ref={containerRef}
        style={{ width: cfg.width, height: cfg.height }}
        className="overflow-hidden rounded-xl border border-rose-500/15 bg-black/30 flex items-center justify-center"
      />
    </div>
  );
}
