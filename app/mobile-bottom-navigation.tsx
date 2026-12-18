'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FindHomeLink } from './find-home-link';
import { ListPropertyButton } from './property-actions';

export function MobileBottomNavigation() {
  const pathname = usePathname();
  return <nav className="mobile-bottom-navigation" aria-label="Mobile property navigation">
    <FindHomeLink aria-current={pathname === '/buy-property-in-jaipur' ? 'page' : undefined}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3 10 9-7 9 7v11H3Z"/><path d="M9 21v-8h6v8"/></svg><span>Buy</span>
    </FindHomeLink>
    <ListPropertyButton purpose="Buy" mobileNavigation/>
    <Link href="/rent-property-in-jaipur" aria-current={pathname === '/rent-property-in-jaipur' ? 'page' : undefined}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-3-3 3-3m-6 0 3-3"/></svg><span>Rent</span>
    </Link>
  </nav>;
}
