'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FindHomeLink } from './find-home-link';
import { BrandLogo } from './brand-logo';
import { PropertyIcon } from './property-icon';
import { WishlistLink } from './wishlist-controls';
import { usePublicBusiness } from '@/lib/use-public-business';

export function MobileNavigationPanel({ close, onList }: { close: () => void; onList?: () => void; home?: boolean }) {
  const business = usePublicBusiness();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; }, [close]);
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desktop = window.matchMedia('(min-width: 1024px)');
    const resize = () => { if (desktop.matches) closeRef.current(); };
    desktop.addEventListener('change', resize);
    return () => { desktop.removeEventListener('change', resize); modal?.close(); document.body.style.overflow = previous; };
  }, []);
  const links = [
    { href: '/buy-property-in-jaipur', label: business.buyLabel, note: 'Explore homes, land and plots' },
    { href: '/sell-property-in-jaipur', label: business.sellLabel, note: 'Give your property its next chapter' },
    { href: '/rent-property-in-jaipur', label: business.rentLabel, note: 'Make your next move' },
    { href: '/our-story', label: business.storyLabel, note: 'Get to know GD Homes' },
    { href: '/connect-with-us', label: business.contactLabel, note: 'Let us hear your plans' },
  ];
  return <dialog ref={dialog} className="mobile-navigation-panel" aria-label="Mobile navigation" onCancel={event => { event.preventDefault(); close(); }}><div className="mobile-navigation-inner"><header className="mobile-navigation-header"><Link href="/" onClick={close} className="brand-home-link" aria-label="GD Homes home"><BrandLogo/></Link><button type="button" onClick={close} aria-label="Close navigation"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 6 12 12M6 18 18 6"/></svg></button></header><div className="mobile-navigation-body"><div className="mobile-wishlist-entry"><WishlistLink onClick={close} showLabel/></div><p className="eyebrow">Your next chapter starts here</p><nav aria-label="Mobile navigation links">{links.map((link, index) => link.href === '/buy-property-in-jaipur' ? <FindHomeLink key={link.href} onClick={close}><span className="mobile-navigation-number">0{index + 1}</span><span><span className="editorial mobile-navigation-label">{link.label}</span><small>{link.note}</small></span><PropertyIcon name="arrow"/></FindHomeLink> : <Link key={link.href} href={link.href} onClick={close}><span className="mobile-navigation-number">0{index + 1}</span><span><span className="editorial mobile-navigation-label">{link.label}</span><small>{link.note}</small></span><PropertyIcon name="arrow"/></Link>)}</nav></div><footer className="mobile-navigation-footer">{onList ? <button type="button" onClick={() => { close(); onList(); }}>{business.listLabel} <PropertyIcon name="arrow"/></button> : <Link href="/sell-property-in-jaipur" onClick={close}>{business.listLabel} <PropertyIcon name="arrow"/></Link>}<p>Buy. Sell. Rent. Belong.<span>Exclusively Jaipur.</span></p></footer></div></dialog>;
}

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  return <><button type="button" className="interior-mobile-menu" aria-label="Open navigation" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>{open && <MobileNavigationPanel close={() => setOpen(false)}/>}</>;
}
