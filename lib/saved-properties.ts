'use client';

import { useMemo, useSyncExternalStore } from 'react';

const key = 'gd-homes-saved';
const changed = 'gd-homes-saved-changed';
let memory = '[]';

function snapshot() {
  try { return localStorage.getItem(key) || '[]'; }
  catch { return memory; }
}
function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === key || event.key === null) notify(); };
  window.addEventListener('storage', onStorage);
  window.addEventListener(changed, notify);
  return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(changed, notify); };
}
function save(ids: string[]) {
  memory = JSON.stringify(ids);
  try { localStorage.setItem(key, memory); } catch { /* Retain favourites for this tab if storage is unavailable. */ }
  window.dispatchEvent(new Event(changed));
}

export function useSavedProperties(): [string[], (ids: string[]) => void] {
  const serialized = useSyncExternalStore(subscribe, snapshot, () => '[]');
  const saved = useMemo(() => {
    try {
      const ids: unknown = JSON.parse(serialized);
      return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
    } catch { return []; }
  }, [serialized]);
  return [saved, save];
}
