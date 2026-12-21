import { BusinessText } from './business-text';
import Link from 'next/link';
import { FindHomeLink } from './find-home-link';
import { SiteFooter } from './site-footer';
import { SeoEnquiry } from './seo-enquiry-section';
import { BrandLogo } from './brand-logo';
import { MobileNavigation } from './mobile-navigation';
import { WishlistLink } from './wishlist-controls';
import { PropertyIcon } from './property-icon';
import { propertyTypes } from '@shared/property-types';
import type { ReactNode } from 'react';
import { absoluteUrl, areaPages, jsonLd } from '@/lib/seo';

export function JsonLd({ data }: { data: unknown }) { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }}/>; }
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const complete = [{ name: 'Home', path: '/' }, ...items];
  return <><nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-[#72816a]">{complete.map((item, index) => <span key={item.path}>{index > 0 && <span className="mr-2 text-[#a6ae9b]">/</span>}{index === complete.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.path} className="hover:text-navy hover:underline">{item.name}</Link>}</span>)}</nav>{absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: complete.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: absoluteUrl(item.path) })) }}/>}</>;
}
function InteriorLogo() { return <Link href="/" aria-label="GD Homes home" className="brand-home-link"><BrandLogo priority/></Link>; }
export function SeoShell({ children }: { children: ReactNode }) {
  return <div className="interior-site"><header className="interior-header"><div className="interior-header-inner"><InteriorLogo/><nav aria-label="Main navigation" className="interior-navigation"><FindHomeLink><BusinessText field="buyLabel"/></FindHomeLink><Link href="/sell-property-in-jaipur"><BusinessText field="sellLabel"/></Link><Link href="/rent-property-in-jaipur"><BusinessText field="rentLabel"/></Link><Link href="/our-story"><BusinessText field="storyLabel"/></Link><Link href="/connect-with-us"><BusinessText field="contactLabel"/></Link><Link href="/sell-property-in-jaipur" className="interior-list-link"><BusinessText field="listLabel"/> <PropertyIcon name="arrow"/></Link></nav><div className="interior-header-actions"><WishlistLink/><MobileNavigation/></div></div></header><main className="interior-main">{children}</main><SiteFooter/></div>;
}
export function SeoBrowseLinks() {
 return <section className="seo-browse"><p className="eyebrow text-gold">Explore your options</p><h2 className="editorial">Find the right property in Jaipur.</h2><nav className="seo-topic-links" aria-label="Jaipur property services"><Link href="/buy-property-in-jaipur">Buy property in Jaipur</Link><Link href="/rent-property-in-jaipur">Rent property in Jaipur</Link><Link href="/sell-property-in-jaipur">Sell property in Jaipur</Link><Link href="/connect-with-us">Contact our Jaipur office</Link></nav><nav className="seo-topic-links" aria-label="Jaipur property types">{Object.entries(propertyTypes).map(([slug, page]) => <Link href={slug === 'plots' ? '/buy-property-in-jaipur?category=plots' : `/property-types/${slug}`} key={slug}>{page.name} in Jaipur</Link>)}</nav><nav className="seo-topic-links" aria-label="Jaipur locality searches">{Object.entries(areaPages).map(([slug, area]) => <Link href={`/jaipur/${slug}`} key={slug}>Property in {area.name}</Link>)}</nav></section>;
}
export function SeoHomeContent() {
 return <section className="seo-home mx-auto max-w-7xl px-5 py-14 lg:px-8"><p className="eyebrow text-gold">Buy, sell and rent in Jaipur</p><h2 className="editorial mt-3 text-3xl sm:text-4xl">Property in Jaipur, for your next chapter.</h2><p className="mt-5 max-w-3xl text-base leading-8 text-slate-500">Explore flats, villas, independent houses and plots with GD Homes. Compare property for sale and homes for rent in Jaipur by asking price, floor area and locality, or publish a listing for a property you own or are authorised to market.</p>
 <div className="seo-service-grid"><article><span className="eyebrow text-gold">For buyers</span><h3 className="editorial">A place of your own.</h3><p>Compare homes for sale in Jaipur. Review the listed rooms and area, shortlist a locality, and confirm documents and availability before you commit.</p><Link href="/buy-property-in-jaipur">Buy property in Jaipur <PropertyIcon name="arrow"/></Link></article><article><span className="eyebrow text-gold">For renters</span><h3 className="editorial">Make your next move.</h3><p>Browse monthly rental listings and compare the space you need. Ask about deposits, maintenance, furnishing and move-in dates for each home.</p><Link href="/rent-property-in-jaipur">Rent a home in Jaipur <PropertyIcon name="arrow"/></Link></article><article><span className="eyebrow text-gold">For owners</span><h3 className="editorial">Give your property a story.</h3><p>List a Jaipur flat, house, villa or plot with an accurate asking price, description and photo. Review the details before publishing.</p><Link href="/sell-property-in-jaipur">Sell or list your Jaipur property <PropertyIcon name="arrow"/></Link></article></div>
 <SeoBrowseLinks/>
 <section className="seo-home-faq"><div><p className="eyebrow text-gold">A little guidance</p><h2 className="editorial">Your Jaipur property<br/>search, made clearer.</h2><Link href="/our-story">How GD Homes works <PropertyIcon name="arrow"/></Link></div><div>{[
  { q: 'How can I find property for sale in Jaipur?', a: 'Open the Buy property page or use the homepage search. Choose your property type and budget, then review individual listings for the asking price, area and location. Availability and ownership should be confirmed independently.' },
  { q: 'Can I search for flats for rent near my location?', a: 'Yes. Choose Rent, select Apartment and use Detect on the homepage. Allow location access and select a radius. Only listings with a saved property map point can appear in nearby results; manual locality search is also available.' },
  { q: 'How do I sell or rent out my Jaipur property?', a: 'Choose List your property, enter the Jaipur locality, select Buy for a sale listing or Rent for a rental listing, then add an asking price, area, description and authorised photography. Review your listing before publishing.' },
  { q: 'Are the property prices and availability verified?', a: 'Prices are asking amounts supplied with the listing. Confirm the current price, availability, property documents and charges directly. Demonstration listings do not represent verified available offers. Confirm the exact property reference with GD Homes.' },
 ].map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></section><SeoEnquiry/></section>;
}
