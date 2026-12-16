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
export function pageMetadata(title: string, description: string, path: string, noindex = false, image?: { url: string; alt: string }): Metadata {
  const url = absoluteUrl(path);
  const socialImage = image ?? { url: absoluteUrl('/opengraph-image') || '/opengraph-image', alt: 'GD Homes - Buy, Sell and Rent Property in Jaipur' };
  return {
    title, description, alternates: url ? { canonical: url } : undefined,
    robots: { index: indexingEnabled && !noindex, follow: true, googleBot: { index: indexingEnabled && !noindex, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: { type: 'website', locale: 'en_IN', siteName: 'GD Homes Jaipur', title, description, ...(url ? { url } : {}), images: [image ? socialImage : { ...socialImage, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [socialImage] },
  };
}
export const intentPages = {
  'buy-property-in-jaipur': {
    title: 'Buy Property in Jaipur | Flats, Villas & Houses', purpose: 'Buy',
    description: 'Explore flats, villas and independent houses for sale in Jaipur. Compare asking prices, locations and property details with GD Homes.',
    heading: 'Find a property to buy in Jaipur.',
    intro: 'Compare homes across Jaipur by budget, property type and locality. Open each listing for its asking price, floor area and room details, then send an enquiry to discuss availability.',
    guideTitle: 'What to check before buying a home',
    guide: ['Set your total budget, including transaction costs and any planned repairs.', 'Visit the property and compare its layout, approach road, parking and surroundings.', 'Have ownership, approvals and applicable project registration reviewed by a qualified professional before committing.'],
    faqs: [{ q: 'Can I search properties near my current location in Jaipur?', a: 'Yes. Use Detect on the homepage, allow location access and choose a search radius. Nearby results require a saved map point on the property listing.' }, { q: 'Are the asking prices the final sale prices?', a: 'No. Prices are supplied with the listing. Confirm the current asking price, availability and transaction terms directly before making a decision.' }],
  },
  'rent-property-in-jaipur': {
    title: 'Property for Rent in Jaipur | Flats & Rental Homes', purpose: 'Rent',
    description: 'Find apartments and homes for rent in Jaipur. Compare monthly rent, bedrooms, area and locality, save favourites and enquire through GD Homes.',
    heading: 'Find your next rental home in Jaipur.',
    intro: 'Explore rental listings for your next move in Jaipur. Compare monthly rent, bedrooms and floor area, and ask about furnishing, deposit, maintenance and move-in availability.',
    guideTitle: 'Make your rental shortlist work for you',
    guide: ['Choose a monthly budget that also allows for maintenance, utilities and commuting.', 'Ask about the security deposit, lock-in period, notice period and restrictions.', 'Inspect the home and record its condition before agreeing to the rental terms.'],
    faqs: [{ q: 'Are rental prices shown per month?', a: 'Yes. Rental listings show the monthly asking rent. Deposits, maintenance and other charges should be confirmed separately.' }, { q: 'How do I enquire about a rental?', a: 'Open the property page, review the details and submit your enquiry. The current application records enquiries; automated owner notifications have not yet been configured.' }],
  },
  'sell-property-in-jaipur': {
    title: 'Sell Property in Jaipur | List Your Property', purpose: 'Sell',
    description: 'List your Jaipur apartment, villa, house or plot for sale with GD Homes. Add property details, asking price, photo and location in the listing studio.',
    heading: 'Give your Jaipur property its next beginning.',
    intro: 'Create a clear listing for a property you own or are authorised to market in Jaipur. Add an asking price, floor area, description and photo, then review everything before publishing.',
    guideTitle: 'Build a listing buyers can understand',
    guide: ['Use an accurate title, property type, locality and asking price.', 'Describe the condition, amenities, furnishing and availability honestly, using photography you have permission to publish.', 'Add the property’s actual map coordinates if you want it included in nearby searches. Review the preview before publishing.'],
    faqs: [{ q: 'Which cities can I list a property in?', a: 'GD Homes currently accepts listings in Jaipur only. The city is fixed to Jaipur in the listing form.' }, { q: 'Do I need coordinates to publish a listing?', a: 'Coordinates are optional, but listings without them cannot appear in distance-based nearby results. Only use the property’s actual position.' }],
  },
} as const;
export const areaPages = {
  mansarovar: { name: 'Mansarovar', focus: 'Compare apartments and independent homes in Mansarovar using your budget, space requirements and preferred daily route.' },
  'vaishali-nagar': { name: 'Vaishali Nagar', focus: 'Explore flats, houses and villas in Vaishali Nagar. Compare the specific street, floor, parking and property condition rather than relying on the locality name alone.' },
  jagatpura: { name: 'Jagatpura', focus: 'Shortlist homes in Jagatpura by monthly rent or purchase budget. Ask about move-in readiness, building access and recurring maintenance charges.' },
  sanganer: { name: 'Sanganer', focus: 'Browse property listings in Sanganer and confirm the exact neighbourhood and map point. A broad area label can cover several different residential pockets.' },
  'malviya-nagar': { name: 'Malviya Nagar', focus: 'Compare available homes in Malviya Nagar by room layout, usable area and asking price. Visit the actual property to assess light, noise and access.' },
  'ajmer-road': { name: 'Ajmer Road', focus: 'Explore homes listed along Ajmer Road and verify the exact project or colony. Use coordinates to compare the location with the places you travel to regularly.' },
} as const;
export const staticSeoPaths = ['/', '/properties', '/about-gd-homes', ...Object.keys(propertyTypes).map(slug => `/property-types/${slug}`), ...Object.keys(intentPages).map(slug => `/${slug}`), ...Object.keys(areaPages).map(slug => `/jaipur/${slug}`)];
export function jsonLd(data: unknown) { return JSON.stringify(data).replace(/</g, '\\u003c'); }
