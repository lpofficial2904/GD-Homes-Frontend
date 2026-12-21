import type { Property } from '../../backend/lib/properties.ts';
import { distanceKm, hasMapPoint, type MapPoint } from '../../backend/lib/nearby.ts';
import { matchesLocality, propertyLocalities } from '../../backend/lib/property-localities.ts';
import { isJaipurCity } from '../../backend/lib/service-area.ts';

function neighbourhoodArtwork(label: string) {
  const slug = /\bmanpur\b|\bteelawala\b/i.test(label) ? 'manpur-teelawala'
    : /\bbalawala\b/i.test(label) ? 'balawala'
    : /\bajmer\s+road\b/i.test(label) ? 'ajmer-road'
    : /\bdiggi\s+road\b/i.test(label) ? 'diggi-road' : null;
  return slug ? `/neighbourhoods/${slug}-v1.webp` : undefined;
}

export function neighbourhoodCards(properties: Property[], origin?: MapPoint | null) {
  const available = properties.filter(property => !property.id.startsWith('gd-')
    && (!property.status || property.status === 'published') && isJaipurCity(property.city));
  const point = origin && hasMapPoint(origin) ? origin : null;
  return propertyLocalities(available).map(group => {
    const members = available.filter(property => matchesLocality(property, group.label)).map(property => ({
      property,
      distance: point && hasMapPoint(property) ? distanceKm(point, property) : undefined,
    })).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)
      || Number(b.property.featured) - Number(a.property.featured) || a.property.id.localeCompare(b.property.id));
    const cover = members.find(member => member.property.image.trim());
    if (!cover) return null;
    return { label: group.label, count: members.length, image: cover.property.image,
      artwork: neighbourhoodArtwork(group.label), propertyTitle: cover.property.title, distance: members[0].distance };
  }).filter(card => card !== null).sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)
    || b.count - a.count || a.label.localeCompare(b.label, 'en-IN')).slice(0, 4);
}
