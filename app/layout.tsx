import { WebsiteSettingsBoundary } from './website-settings-boundary';
import { getServerBusiness } from '@/lib/server-business';
import { LiveCatalogue } from './live-catalogue';
import { MobileBottomNavigation } from './mobile-bottom-navigation';
﻿import type { Metadata } from 'next';
import { pageMetadata, siteOrigin, absoluteUrl } from '@/lib/seo';
import './globals.css';
import { LeadAnalytics } from './lead-analytics';
import { AutomaticLocation } from './automatic-location';
import { SiteIdentity } from './site-identity';
import { Suspense } from 'react';
import { PageLoader } from './page-loader';
import { GeneralEnquiryPopup } from './auto-enquiry-popup';
export async function generateMetadata(): Promise<Metadata> {
 const business = await getServerBusiness();
 return {
 ...pageMetadata(business.seoTitle, business.seoDescription, '/'),
 title: { default: business.seoTitle, template: `%s | ${business.name}` },
 metadataBase: new URL(siteOrigin || 'http://localhost:3000'),
 applicationName: business.name, category: 'Real estate',
 icons: { icon: business.logoUrl, shortcut: business.logoUrl, apple: business.logoUrl },
 verification: { ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}), ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}) },
 openGraph: { type: 'website', locale: 'en_IN', siteName: business.name, title: business.seoTitle, description: business.seoDescription, ...(absoluteUrl('/') ? { url: absoluteUrl('/') } : {}), images: [{ url: absoluteUrl('/opengraph-image') || '/opengraph-image', width: 1200, height: 630 }] },
};
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return <html lang="en-IN" data-scroll-behavior="smooth" className="h-full antialiased"><body className="min-h-full"><Suspense fallback={null}><WebsiteSettingsBoundary><SiteIdentity/><AutomaticLocation/><Suspense fallback={null}><PageLoader/><LiveCatalogue/><LeadAnalytics/><GeneralEnquiryPopup/></Suspense><noscript><style>{'.brand-page-loader{display:none!important}'}</style></noscript>{children}<Suspense fallback={null}><MobileBottomNavigation/></Suspense></WebsiteSettingsBoundary></Suspense></body></html>;
}
