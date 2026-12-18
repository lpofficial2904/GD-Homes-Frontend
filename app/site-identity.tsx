import { absoluteUrl } from '@/lib/seo';
import { business } from '@/lib/business';
import { JsonLd } from './seo-shell';

export function SiteIdentity() {
  const url = absoluteUrl('/'); if (!url) return null;
  const profile = process.env.GOOGLE_BUSINESS_PROFILE_URL?.trim();
  const sameAs = profile && /^https:\/\//.test(profile) ? [profile] : undefined;
  return <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${url}#website`, name: business.name, alternateName: 'GD Homes Jaipur', url, inLanguage: 'en-IN', publisher: { '@id': `${url}#organization` } },
    { '@type': 'RealEstateAgent', '@id': `${url}#organization`, name: business.name, url, description: 'Jaipur property enquiries and listings for buying, selling and renting flats, houses, villas and residential plots.', logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/gd-homes-logo.png') }, image: absoluteUrl('/brand/gd-homes-logo.png'), telephone: business.phone, email: business.email,
      address: { '@type': 'PostalAddress', streetAddress: business.streetAddress, addressLocality: business.city, addressRegion: business.region, postalCode: business.postcode, addressCountry: 'IN' },
      areaServed: { '@type': 'City', name: 'Jaipur', containedInPlace: { '@type': 'State', name: 'Rajasthan' } },
      hasMap: business.mapsUrl,
      knowsAbout: ['Property for sale in Jaipur', 'Residential plots in Jaipur', 'Apartments for sale in Jaipur', 'Homes for rent in Jaipur', 'Jaipur property listings'],
      contactPoint: { '@type': 'ContactPoint', telephone: business.phone, email: business.email, contactType: 'Property enquiries', areaServed: 'Jaipur' }, ...(sameAs ? { sameAs } : {}),
    },
  ] }}/>;
}
