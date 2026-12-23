'use client';
import { usePublicBusiness } from '@/lib/use-public-business';
import Link from 'next/link';
import { areaPages } from '@/lib/seo';
import { BrandLogo } from './brand-logo';
import { PropertyIcon } from './property-icon';

const links = [
  { href: '/buy-property-in-jaipur', label: 'Find Your Home' },
  { href: '/sell-property-in-jaipur', label: 'Sell With Us' },
  { href: '/rent-property-in-jaipur', label: 'Homes for Rent' },
  { href: '/buy-property-in-jaipur?category=plots', label: 'Land & Plots' },
  { href: '/properties', label: 'Explore All Properties' },
];

export function SiteFooter() {
  const business = usePublicBusiness();
  return <footer className="signature-footer">
    <div className="signature-footer-inner">
      <div className="signature-footer-invitation">
        <div><p className="signature-footer-eyebrow"><span/>{business.footerEyebrow}</p><h2 className="editorial">{business.footerTitle}<br/><em>{business.footerAccent}</em></h2></div>
        <div className="signature-footer-invitation-action"><p>Looking to buy, sell or rent property in Jaipur?<br/>Compare current listings or share your requirements with GD Homes.</p><Link href="/properties">Explore properties <span><PropertyIcon name="arrow"/></span></Link></div>
      </div>
      <div className="signature-footer-columns">
        <div className="signature-footer-brand"><Link href="/" aria-label="GD Homes home" className="signature-footer-logo"><BrandLogo/></Link><p>{business.footerIntro}</p><span className="signature-footer-city"><PropertyIcon name="pin"/>{business.city}, {business.region}</span></div>
        <nav aria-label="Footer property navigation"><h3>Explore properties</h3>{links.map(link => <Link key={link.href} href={link.href}>{({'Find Your Home':business.buyLabel,'Sell With Us':business.sellLabel,'Homes for Rent':business.rentLabel} as Record<string,string>)[link.label] || link.label}<PropertyIcon name="arrow"/></Link>)}</nav>
        <nav aria-label="Footer Jaipur neighbourhoods"><h3>Jaipur neighbourhoods</h3>{Object.entries(areaPages).map(([slug, area]) => <Link key={slug} href={`/jaipur/${slug}`}>{area.name}<PropertyIcon name="arrow"/></Link>)}</nav>
        <div className="signature-footer-contact"><h3>Connect with GD Homes</h3><address className="signature-footer-details"><div className="footer-office-location"><p><PropertyIcon name="pin"/><span>{business.address}</span></p><a href={business.mapsUrl} target="_blank" rel="noopener noreferrer"><PropertyIcon name="pin"/><span>Directions to our Jaipur office</span></a></div><a href={`tel:${business.phone}`}><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg><span>{business.displayPhone}</span></a><a href={`mailto:${business.email}`}><PropertyIcon name="home"/><span>{business.email}</span></a></address><div className="signature-footer-contact-actions"><a href={`tel:${business.phone}`}><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg>Call us</a><a href={`https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${business.name}, I would like to know more about properties.`)}`} target="_blank" rel="noopener noreferrer">WhatsApp<PropertyIcon name="arrow"/></a></div><Link href="/connect-with-us" className="signature-footer-about">Connect With Us <PropertyIcon name="arrow"/></Link><Link href="/our-story" className="signature-footer-about">Our Story <PropertyIcon name="arrow"/></Link></div>
      </div>
      <nav aria-label="Social profiles" className="footer-social-links">{[['Instagram',business.instagramUrl],['Facebook',business.facebookUrl],['YouTube',business.youtubeUrl],['LinkedIn',business.linkedinUrl]].filter(([,url])=>Boolean(url)).map(([name,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} <span aria-hidden="true">?</span></a>)}</nav>
      <div className="signature-footer-bottom"><span>© {new Date().getFullYear()} {business.name}. All rights reserved.</span><p>{business.tagline}</p><Link href="/privacy-policy">Privacy policy</Link></div>
    </div>
  </footer>;
}
