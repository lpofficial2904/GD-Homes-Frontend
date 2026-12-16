'use client';

import Link from 'next/link';
import { useSavedProperties } from '@/lib/saved-properties';

function Heart() {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4a5.5 5.5 0 0 0-8 1 5.5 5.5 0 0 0-8-1c-3 3-2 6 0 8l8 9 8-9c2-2 3-5 0-8Z"/></svg>;
}

export function WishlistButton({ id, title, label = false }: { id: string; title: string; label?: boolean }) {
  const [saved, setSaved] = useSavedProperties();
  const selected = saved.includes(id);
  return <button type="button" className={`wishlist-save${selected ? ' is-saved' : ''}${label ? ' wishlist-save-labelled' : ''}`} aria-label={`${selected ? 'Remove' : 'Save'} ${title} ${selected ? 'from' : 'to'} wishlist`} aria-pressed={selected} onClick={() => setSaved(selected ? saved.filter(value => value !== id) : [...saved, id])}><Heart/>{label && <span>{selected ? 'Saved to wishlist' : 'Save to wishlist'}</span>}</button>;
}

export function WishlistLink({ onClick, showLabel = false }: { onClick?: () => void; showLabel?: boolean }) {
  const [saved] = useSavedProperties();
  return <Link href="/wishlist" onClick={onClick} className={`wishlist-nav-link${showLabel ? ' wishlist-nav-labelled' : ''}`} aria-label={`Open wishlist: ${saved.length} saved properties`}><Heart/>{showLabel && <span>My wishlist</span>}{saved.length > 0 && <span className="wishlist-nav-count">{saved.length}</span>}</Link>;
}
