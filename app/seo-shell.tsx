import {WebsiteServices,WebsiteFaqs} from './website-services';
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
  return <><nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-[#516a83]">{complete.map((item, index) => <span key={item.path}>{index > 0 && <span className="mr-2 text-[#516a83]">/</span>}{index === complete.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.path} className="hover:text-navy hover:underline">{item.name}</Link>}</span>)}</nav>{absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: complete.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: absoluteUrl(item.path) })) }}/>}</>;
}
function InteriorLogo() { return <Link href="/" aria-label="GD Homes home" className="brand-home-link"><BrandLogo priority/></Link>; }
export function SeoShell({ children }: { children: ReactNode }) {
  return <div className="interior-site"><header className="interior-header"><div className="interior-header-inner"><InteriorLogo/><nav aria-label="Main navigation" className="interior-navigation"><FindHomeLink><BusinessText field="buyLabel"/></FindHomeLink><Link href="/sell-property-in-jaipur"><BusinessText field="sellLabel"/></Link><Link href="/rent-property-in-jaipur"><BusinessText field="rentLabel"/></Link><Link href="/our-story"><BusinessText field="storyLabel"/></Link><Link href="/connect-with-us"><BusinessText field="contactLabel"/></Link><Link href="/sell-property-in-jaipur" className="interior-list-link"><BusinessText field="listLabel"/> <PropertyIcon name="arrow"/></Link></nav><div className="interior-header-actions"><WishlistLink/><MobileNavigation/></div></div></header><main className="interior-main">{children}</main><SiteFooter/></div>;
}
export function SeoBrowseLinks() {
 return <section className="seo-browse"><p className="eyebrow text-gold">Explore your options</p><h2 className="editorial">Find the right property in Jaipur.</h2><nav className="seo-topic-links" aria-label="Jaipur property services"><Link href="/buy-property-in-jaipur">Buy property in Jaipur</Link><Link href="/rent-property-in-jaipur">Rent property in Jaipur</Link><Link href="/sell-property-in-jaipur">Sell property in Jaipur</Link><Link href="/connect-with-us">Contact our Jaipur office</Link></nav><nav className="seo-topic-links" aria-label="Jaipur property types">{Object.entries(propertyTypes).map(([slug, page]) => <Link href={slug === 'plots' ? '/buy-property-in-jaipur?category=plots' : `/property-types/${slug}`} key={slug}>{page.name} in Jaipur</Link>)}</nav><nav className="seo-topic-links" aria-label="Jaipur locality searches">{Object.entries(areaPages).map(([slug, area]) => <Link href={`/jaipur/${slug}`} key={slug}>Property in {area.name}</Link>)}</nav></section>;
}
export function SeoHomeContent() {
 return <section className="seo-home mx-auto max-w-7xl px-5 py-14 lg:px-8"><p className="eyebrow text-gold">Buy, sell and rent in Jaipur</p><h2 className="editorial mt-3 text-3xl sm:text-4xl"><BusinessText field="homeContentTitle"/></h2><p className="mt-5 max-w-3xl text-base leading-8 text-slate-500"><BusinessText field="homeContentIntro"/></p>
 <WebsiteServices/>
 <SeoBrowseLinks/>
 <section className="seo-home-faq"><div><p className="eyebrow text-gold">A little guidance</p><h2 className="editorial"><BusinessText field="faqTitle"/></h2><Link href="/our-story">How GD Homes works <PropertyIcon name="arrow"/></Link></div><WebsiteFaqs/></section><SeoEnquiry/></section>;
}
