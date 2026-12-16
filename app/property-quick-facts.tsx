import type { Property } from '@shared/properties';

export function PropertyQuickFacts({ property }: { property: Property }) {
  const values = property.details?.values;
  if (!values) return null;
  const chips: string[] = [];
  if (typeof values.furnishing === 'string') chips.push(values.furnishing);
  if (typeof values.landUse === 'string') chips.push(values.landUse + ' land');
  if (typeof values.floor === 'number' && typeof values.totalFloors === 'number') chips.push(`Floor ${values.floor} of ${values.totalFloors}`);
  if (typeof values.coveredParking === 'number' && typeof values.openParking === 'number') {
    const parking = values.coveredParking + values.openParking;
    chips.push(parking ? `${parking} parking ${parking === 1 ? 'space' : 'spaces'}` : 'No parking');
  }
  if (!chips.length && typeof values.constructionStatus === 'string') chips.push(values.constructionStatus);
  return chips.length ? <ul className="property-quick-facts" aria-label="Additional property highlights">{chips.slice(0, 3).map(chip => <li key={chip}>{chip}</li>)}</ul> : null;
}
