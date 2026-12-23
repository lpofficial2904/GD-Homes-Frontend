'use client';
﻿import { absoluteUrl } from '@/lib/seo';
import { usePublicBusiness } from '@/lib/use-public-business';
import { socialProfileUrls } from '@/lib/social-profile-urls';
import { JsonLd } from './seo-shell';

export function SiteIdentity() {
 const business = usePublicBusiness();
  const url = absoluteUrl('/'); if (!url) return null;
  const sameAs = socialProfileUrls([business.facebookUrl, business.instagramUrl, business.youtubeUrl, business.linkedinUrl]);
  return <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${url}#website`, name: business.name, alternateName: business.name, url, inLanguage: 'en-IN', publisher: { '@id': `${url}#organization` } },
    { '@type': 'RealEstateAgent', '@id': `${url}#organization`, name: business.name, url, description: 'Jaipur property enquiries and listings for buying, selling and renting flats, houses, villas and residential plots.', logo: { '@type': 'ImageObject', url: absoluteUrl(business.logoUrl) }, image: absoluteUrl(business.logoUrl), telephone: business.phone, email: business.email,
      address: { '@type': 'PostalAddress', streetAddress: business.streetAddress, addressLocality: business.city, addressRegion: business.region, postalCode: business.postcode, addressCountry: 'IN' },
      areaServed: { '@type': 'City', name: 'Jaipur', containedInPlace: { '@type': 'State', name: 'Rajasthan' } },
      hasMap: business.mapsUrl,
      ...(business.officeLatitude && business.officeLongitude ? { geo: { '@type': 'GeoCoordinates', latitude: Number(business.officeLatitude), longitude: Number(business.officeLongitude) } } : {}),
      knowsAbout: ['Property for sale in Jaipur', 'Residential plots in Jaipur', 'Apartments for sale in Jaipur', 'Homes for rent in Jaipur', 'Jaipur property listings'],
      contactPoint: { '@type': 'ContactPoint', telephone: business.phone, email: business.email, contactType: 'Property enquiries', areaServed: 'Jaipur' }, ...(sameAs.length ? { sameAs } : {}),
    },
  ] }}/>;
}
