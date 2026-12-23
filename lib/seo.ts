import type { Metadata } from 'next';
import { propertyTypes } from '@shared/property-types';

function publicOrigin(): string | null {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:' || url.username || url.password || url.hostname === 'localhost' || /^127\.|^192\.168\.|^10\./.test(url.hostname)) return null;
    return url.origin;
  } catch { return null; }
}
export const siteOrigin = publicOrigin();
export const indexingEnabled = Boolean(siteOrigin) && process.env.SEO_INDEXING_ENABLED === 'true';
export function absoluteUrl(path: string) { return siteOrigin ? new URL(path, siteOrigin).href : undefined; }
// Editorial keyword tags are descriptive only; Google does not use them for ranking.
export function pageKeywords(title: string, path: string, description = ''): string[] {
 const words = ['GD Homes', title.replace(/\s*\|.*$/, '').trim()];
 if(path === '/') return [...new Set([...words,'property in Jaipur','buy property in Jaipur','sell home in Jaipur','property for rent in Jaipur','property near me','plot near me in Jaipur','buy home near me'])];
 const utility = /^\/(?:privacy-policy|listing-information-policy|wishlist)(?:\/|$)/.test(path);
 if(utility) return [...new Set(words)];
 const city = path.startsWith('/jaipur/') || /^\/(?:properties|property-types|buy-property|rent-property|sell-property)/.test(path);
 const routeArea = path.split('/')[2];
 if(path.startsWith('/jaipur/') && routeArea && !['properties','buy','rent','pincode','property-market'].includes(routeArea)) {
  const locality = routeArea.split('-').map(word=>word[0]?.toUpperCase()+word.slice(1)).join(' ');
  words.push('property in '+locality+', Jaipur');
 }
 const rent = /(?:^|\/|-)rent(?:\/|-|$)/.test(path) || /\bfor rent\b|\brental (?:property|home|flat)/i.test(title+' '+description);
 const sell = path === '/sell-property-in-jaipur';
 const plot = /(?:^|\/)(?:plots|residential-plots)(?:\/|$)/.test(path);
 const villa = /(?:^|\/)villas?(?:\/|$)/.test(path);
 const flat = /(?:^|\/)flats?(?:\/|$)/.test(path);
 const house = /(?:^|\/)(?:houses|independent-houses)(?:\/|$)/.test(path);
 const commercial = /(?:^|\/)commercial(?:\/|$)/.test(path);
 const kind = plot ? 'plot' : villa ? 'villa' : flat ? 'flat' : house ? 'house' : commercial ? 'commercial property' : 'property';
 const pincode = path.match(/^\/jaipur\/pincode\/(\d{6})$/)?.[1];
 if(pincode) return [...new Set([...words,'property in Jaipur '+pincode])];
 if(city) {
  words.push(sell?'sell property in Jaipur':kind+(rent?' for rent in Jaipur':' for sale in Jaipur'));
  words.push(sell?'sell home in Jaipur':rent?kind+' for rent near me':plot?'plot near me in Jaipur':kind+' near me');
 }
 if(path==='/our-story'||path==='/connect-with-us') words.push('Jaipur property enquiries','buy sell rent property in Jaipur');
 return [...new Set(words.filter(Boolean))];
}
export function pageMetadata(title: string, description: string, path: string, noindex = false, image?: { url: string; alt: string }, editorialKeyword?: string, secondaryKeywords: string[] = []): Metadata {
  const url = absoluteUrl(path);
  const socialImage = image ?? { url: absoluteUrl('/opengraph-image') || '/opengraph-image', alt: 'GD Homes - Buy, Sell and Rent Property in Jaipur' };
  return {
    title, description, keywords: [...new Set([...pageKeywords(title,path,description),...(editorialKeyword?.trim()?[editorialKeyword.trim()]:[]),...secondaryKeywords.slice(0,6)])], alternates: url ? { canonical: url } : undefined,
    robots: { index: indexingEnabled && !noindex, follow: true, googleBot: { index: indexingEnabled && !noindex, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: { type: 'website', locale: 'en_IN', siteName: 'GD Homes Jaipur', title, description, ...(url ? { url } : {}), images: [image ? socialImage : { ...socialImage, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [socialImage] },
  };
}
export const intentPages = {
  'buy-property-in-jaipur': {
    title: 'Buy Property in Jaipur | Flats, Villas, Houses & Plots for Sale', purpose: 'Buy',
    description: 'Explore flats, villas, independent houses and plots for sale in Jaipur. Choose a property category and compare asking prices, locations and details with GD Homes.',
    heading: 'Find your home. Or space to build it.',
    intro: 'Discover homes and plots for sale across Jaipur in one collection. Choose a category, compare location and budget, and open each listing for its area, asking price and complete details.',
    guideTitle: 'What to check before buying a property',
    guide: ['Set your total budget, including transaction costs and any planned repairs.', 'Visit the property and compare its layout, approach road, parking and surroundings.', 'Have ownership, approvals and applicable project registration reviewed by a qualified professional before committing.'],
    faqs: [{ q: 'Can I search properties near my current location in Jaipur?', a: 'Yes. Use Detect on the homepage, allow location access and choose a search radius. Nearby results require a saved map point on the property listing.' }, { q: 'Are the asking prices the final sale prices?', a: 'No. Prices are supplied with the listing. Confirm the current asking price, availability and transaction terms directly before making a decision.' }],
  },
  'rent-property-in-jaipur': {
    title: 'Property for Rent in Jaipur | Flats, Houses & Villas', purpose: 'Rent',
    description: 'Find apartments and homes for rent in Jaipur. Compare monthly rent, bedrooms, area and locality, save favourites and enquire through GD Homes.',
    heading: 'Property for rent in Jaipur, for your next move.',
    intro: 'Explore rental listings for your next move in Jaipur. Compare monthly rent, bedrooms and floor area, and ask about furnishing, deposit, maintenance and move-in availability.',
    guideTitle: 'Make your rental shortlist work for you',
    guide: ['Choose a monthly budget that also allows for maintenance, utilities and commuting.', 'Ask about the security deposit, lock-in period, notice period and restrictions.', 'Inspect the home and record its condition before agreeing to the rental terms.'],
    faqs: [{ q: 'Are rental prices shown per month?', a: 'Yes. Rental listings show the monthly asking rent. Deposits, maintenance and other charges should be confirmed separately.' }, { q: 'How do I enquire about a rental?', a: 'Open the property page, review the details and submit your enquiry. Your enquiry is saved with the selected property reference and sent to the GD Homes enquiry inbox, so the team can discuss its current price, availability and site-visit options.' }],
  },
  'sell-property-in-jaipur': {
    title: 'Sell Property in Jaipur | List Your Flat, House or Plot', purpose: 'Sell',
    description: 'List your Jaipur apartment, villa, house or plot for sale with GD Homes. Add property details, asking price, photo and location in the listing studio.',
    heading: 'Sell your property in Jaipur with GD Homes.',
    intro: 'Create a clear listing for a property you own or are authorised to market in Jaipur. Add an asking price, floor area, description and photo, then review everything before publishing.',
    guideTitle: 'Build a listing buyers can understand',
    guide: ['Use an accurate title, property type, locality and asking price.', 'Describe the condition, amenities, furnishing and availability honestly, using photography you have permission to publish.', 'Add the property’s actual map coordinates if you want it included in nearby searches. Review the preview before publishing.'],
    faqs: [{ q: 'Which cities can I list a property in?', a: 'GD Homes currently accepts listings in Jaipur only. The city is fixed to Jaipur in the listing form.' }, { q: 'Do I need coordinates to publish a listing?', a: 'Coordinates are optional, but listings without them cannot appear in distance-based nearby results. Only use the property’s actual position.' }],
  },
} as const;
export { areaPages } from '@shared/seo-locations';
import { areaPages } from '@shared/seo-locations';
export const staticSeoPaths = ['/', '/properties', '/our-story', '/connect-with-us', '/privacy-policy', ...Object.keys(propertyTypes).filter(slug => slug !== 'plots').map(slug => `/property-types/${slug}`), ...Object.keys(intentPages).map(slug => `/${slug}`), ...Object.keys(areaPages).map(slug => `/jaipur/${slug}`)];
export function jsonLd(data: unknown) { return JSON.stringify(data).replace(/</g, '\\u003c'); }
