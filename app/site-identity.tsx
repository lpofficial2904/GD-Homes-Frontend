import { absoluteUrl } from '@/lib/seo';
import { JsonLd } from './seo-shell';

export function SiteIdentity() {
  const url = absoluteUrl('/');
  if (!url) return null;
  const phone = process.env.BUSINESS_PHONE?.trim();
  const address = process.env.BUSINESS_ADDRESS?.trim();
  return <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${url}#website`, name: 'GD Homes', alternateName: 'GD Homes Jaipur', url, inLanguage: 'en-IN', publisher: { '@id': `${url}#organization` } },
    { '@type': address ? 'RealEstateAgent' : 'Organization', '@id': `${url}#organization`, name: 'GD Homes', url, description: 'Property listings for buying, selling and renting in Jaipur, Rajasthan.', logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/gd-homes-logo.png') }, image: absoluteUrl('/opengraph-image'), areaServed: { '@type': 'City', name: 'Jaipur', containedInPlace: { '@type': 'State', name: 'Rajasthan' } }, ...(phone ? { telephone: phone } : {}), ...(address ? { address: { '@type': 'PostalAddress', streetAddress: address, addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' } } : {}) },
  ] }}/>;
}
