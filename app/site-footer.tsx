import Link from 'next/link';
import { areaPages } from '@/lib/seo';
import { BrandLogo } from './brand-logo';
import { PropertyIcon } from './property-icon';

const links = [
  { href: '/buy-property-in-jaipur', label: 'Find Your Home' },
  { href: '/sell-property-in-jaipur', label: 'Sell With Us' },
  { href: '/rent-property-in-jaipur', label: 'Homes for Rent' },
  { href: '/property-types/plots', label: 'Land & Plots' },
  { href: '/properties', label: 'Explore All Properties' },
];

export function SiteFooter() {
  return <footer className="signature-footer">
    <div className="signature-footer-inner">
      <div className="signature-footer-invitation">
        <div><p className="signature-footer-eyebrow"><span/>YOUR NEXT CHAPTER, IN JAIPUR</p><h2 className="editorial">Exceptional spaces.<br/><em>New possibilities.</em></h2></div>
        <div className="signature-footer-invitation-action"><p>From your first search to your next move,<br/>discover the possibilities with GD Homes.</p><Link href="/properties">Explore properties <span><PropertyIcon name="arrow"/></span></Link></div>
      </div>
      <div className="signature-footer-columns">
        <div className="signature-footer-brand"><Link href="/" aria-label="GD Homes home" className="signature-footer-logo"><BrandLogo/></Link><p>Homes, land and new beginnings.<br/>Your property journey starts here.</p><span className="signature-footer-city"><PropertyIcon name="pin"/>Jaipur, Rajasthan</span></div>
        <nav aria-label="Footer property navigation"><h3>Explore properties</h3>{links.map(link => <Link key={link.href} href={link.href}>{link.label}<PropertyIcon name="arrow"/></Link>)}</nav>
        <nav aria-label="Footer Jaipur neighbourhoods"><h3>Jaipur neighbourhoods</h3>{Object.entries(areaPages).map(([slug, area]) => <Link key={slug} href={`/jaipur/${slug}`}>{area.name}<PropertyIcon name="arrow"/></Link>)}</nav>
        <div className="signature-footer-contact"><h3>Connect with GD Homes</h3><address className="signature-footer-details"><p><PropertyIcon name="pin"/><span>Jaipur, Rajasthan, India</span></p><a href="tel:+919828325258"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg><span>+91 98283 25258</span></a></address><div className="signature-footer-contact-actions"><a href="tel:+919828325258"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg>Call us</a><a href="https://wa.me/919828325258?text=Hello%20GD%20Homes%2C%20I%20would%20like%20to%20know%20more%20about%20properties%20in%20Jaipur." target="_blank" rel="noopener noreferrer">WhatsApp<PropertyIcon name="arrow"/></a></div><Link href="/about-gd-homes" className="signature-footer-about">Discover GD Homes <PropertyIcon name="arrow"/></Link></div>
      </div>
      <div className="signature-footer-bottom"><span>© 2026 GD Homes. All rights reserved.</span><p>WE PLAN <i/> WE BUILD <i/> WE DELIVER</p><span>Made for your next move.</span></div>
    </div>
  </footer>;
}
