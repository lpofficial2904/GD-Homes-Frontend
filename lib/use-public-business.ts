'use client';
import { useEffect, useState } from 'react';
import { business } from './business';

export function usePublicBusiness() {
  const [value, setValue] = useState(business);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/site-settings', { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (!response.ok) return;
      const data: unknown = await response.json();
      if (!data || typeof data !== 'object') return;
      const candidate = data as Record<string, unknown>;
      const next = { ...business };
      for (const key of Object.keys(business) as (keyof typeof business)[]) if (typeof candidate[key] === 'string') next[key] = candidate[key];
      if (!/^https:\/\//.test(next.mapsUrl) || !/^\+?\d{7,15}$/.test(next.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) return;
      if (!controller.signal.aborted) setValue(next);
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  return value;
}
