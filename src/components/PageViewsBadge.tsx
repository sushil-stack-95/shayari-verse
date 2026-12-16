'use client';

import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

export function PageViewsBadge() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/page-views', { method: 'POST' })
      .then((res) => res.json())
      .then((data: { views?: number }) => {
        if (active && typeof data.views === 'number') {
          setViews(data.views);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  if (views === null) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
      <Eye className="h-3.5 w-3.5 text-rose-400" />
      <span>{views.toLocaleString('en-IN')} Page Views</span>
    </span>
  );
}
