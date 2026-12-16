import type { Metadata } from 'next';
import { pageMetadata, siteOrigin, absoluteUrl } from '@/lib/seo';
import './globals.css';
import { SiteIdentity } from './site-identity';
import { Suspense } from 'react';
import { PageLoader } from './page-loader';
import { GeneralEnquiryPopup } from './auto-enquiry-popup';
export const metadata: Metadata = {
 ...pageMetadata('Buy, Sell & Rent Property in Jaipur | GD Homes', 'Find property for sale and rent in Jaipur with GD Homes. Explore flats, villas and houses in Mansarovar, Vaishali Nagar, Jagatpura and more.', '/'),
 title: { default: 'Buy, Sell & Rent Property in Jaipur | GD Homes', template: '%s | GD Homes Jaipur' },
 metadataBase: new URL(siteOrigin || 'http://localhost:3000'),
 applicationName: 'GD Homes Jaipur', category: 'Real estate',
 icons: { icon: '/brand/gd-homes-logo.png', shortcut: '/brand/gd-homes-logo.png', apple: '/brand/gd-homes-logo.png' },
 verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
 openGraph: { type: 'website', locale: 'en_IN', siteName: 'GD Homes Jaipur', title: 'Buy, Sell & Rent Property in Jaipur | GD Homes', description: 'Find your next address in Jaipur. Explore properties for sale and rent, or list your property with GD Homes.', ...(absoluteUrl('/') ? { url: absoluteUrl('/') } : {}), images: [{ url: absoluteUrl('/opengraph-image') || '/opengraph-image', width: 1200, height: 630 }] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return <html lang="en-IN" data-scroll-behavior="smooth" className="h-full antialiased"><body className="min-h-full"><SiteIdentity/><Suspense fallback={null}><PageLoader/><GeneralEnquiryPopup/></Suspense><noscript><style>{'.brand-page-loader{display:none!important}'}</style></noscript>{children}</body></html>;
}
