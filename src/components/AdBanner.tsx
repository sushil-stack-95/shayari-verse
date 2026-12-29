'use client';

import React, { useEffect, useRef, useState } from 'react';
import { isCapacitorApp } from '@/lib/native-bridge';

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
  minHeightClass?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdBanner({
  slotId,
  format = 'auto',
  className = '',
  minHeightClass = 'min-h-[90px]',
}: AdBannerProps) {
  const adsenseEnabled = process.env.NEXT_PUBLIC_ENABLE_ADSENSE === 'true';
  const [inApp, setInApp] = useState(true);
  const pushedRef = useRef(false);

  useEffect(() => {
    setInApp(isCapacitorApp());
  }, []);

  useEffect(() => {
    if (!adsenseEnabled || inApp || !slotId || pushedRef.current) return;
    try {
      pushedRef.current = true;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors (e.g. adblockers)
    }
  }, [adsenseEnabled, inApp, slotId]);

  if (!adsenseEnabled || inApp || !slotId) return null;

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-white/5 bg-white/[0.01] flex items-center justify-center ${minHeightClass} ${className}`}
    >
      <ins
        className="adsbygoogle w-full"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-4092338212854824"
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
