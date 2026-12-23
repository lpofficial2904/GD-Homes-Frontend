import type { Property } from '@shared/properties';
import { formatPrice } from '@shared/properties';
import { listingFields } from '@shared/listing-fields';
import { PropertyIcon, AmenityIcon } from './property-icon';

export function PropertySpecifications({ property }: { property: Property }) {
  const details = property.details;
  const values: Record<string, string | number> = { areaUnit: 'Sq.ft', ...details?.values, beds: property.beds, baths: property.baths };
  const context = { ...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value)])), type: property.type, purpose: property.purpose };
  const hidden = new Set(details?.hiddenFields ?? []);
  const fields = listingFields.filter(field => !hidden.has(field.key) && (field.detail || field.key === 'beds' || field.key === 'baths') && (!field.when || field.when(context) || (field.key === 'propertyAge' && property.type !== 'Plot' && !values.constructionStatus)));
  function display(key: string, money?: boolean) {
    const value = values[key];
    if(key==='baths'&&!(Number(value)>0))return <span className="property-not-provided">Not specified</span>;
    return value === undefined || value === '' ? <span className="property-not-provided">Not provided</span> : money ? formatPrice(Number(value)) : value;
  }
  const amenities = details?.amenities ?? [];
  const furnishings = details?.furnishingItems ?? [];
  const sections = [...new Set(fields.map(field => field.section))];
  const sectionIcon = (section: string): 'pin' | 'area' | 'home' | 'check' => /location/i.test(section) ? 'pin' : /area|measurement|plot/i.test(section) ? 'area' : /price|term|approval/i.test(section) ? 'check' : 'home';
  return <section id="property-details" className="property-extended-details" aria-label="Detailed property specifications"><p className="eyebrow text-gold">The complete picture</p><h2 className="editorial">{property.presentation?.specificationsHeading || 'Property details & terms.'}</h2>{!details && <p className="property-specs-legacy-note">This listing has limited supplied information. Missing specifications are marked below; please confirm them with the advertiser.</p>}<p className="property-specs-disclaimer">Details below are supplied by the advertiser. Registration and approval references are declarations, not verification by GD Homes.</p>
    <section className="property-specs-group"><h3 className="property-specs-title"><span className="property-specs-title-icon"><PropertyIcon name="area"/></span>Original measurement</h3><dl><div><dt>Listed area ({String(values.areaKind || 'measurement type not specified').toLowerCase()})</dt><dd>{property.area === 0 ? 'Contact for available sizes' : property.plotOffer ? `${property.plotOffer.minGaj}-${property.plotOffer.maxGaj} gaj` : `${Number(values.areaValue ?? property.area).toLocaleString('en-IN')} ${values.areaUnit}`}</dd></div><div><dt>Normalised comparison area</dt><dd>{property.area === 0 ? 'Not provided' : `${property.plotOffer ? `${property.plotOffer.minGaj * 9}-${property.plotOffer.maxGaj * 9}` : property.area.toLocaleString('en-IN')} sq.ft`}</dd></div></dl></section>
    {sections.map(section => <section className="property-specs-group" key={section}><h3 className="property-specs-title"><span className="property-specs-title-icon"><PropertyIcon name={sectionIcon(section)}/></span>{section}</h3><dl>{fields.filter(field => field.section === section).map(field => <div key={field.key} data-wide={['publicAddress', 'landmark', 'projectName'].includes(field.key) || String(values[field.key] ?? '').length > 42}><dt>{(field.key === 'listedBy' ? 'Listed by' : field.key === 'beds' ? 'Bedrooms' : field.key === 'baths' ? 'Bathrooms' : field.label).replace(' (same selected unit)', ` (${values.areaUnit || 'Sq.ft'})`)}</dt><dd>{display(field.key, field.money)}</dd></div>)}</dl></section>)}
    {!hidden.has('amenities') && <section className="property-specs-group premium-amenities"><div className="amenities-heading"><div><p>THOUGHTFULLY PLANNED</p><h3>Amenities &amp; facilities</h3></div>{amenities.length > 0 && <span>{amenities.length} features</span>}</div>{amenities.length > 0 ? <ul className="amenities-card-grid">{amenities.map(amenity => <li key={amenity}><span className="amenity-card-icon"><AmenityIcon amenity={amenity}/></span><span className="amenity-card-label">{amenity}</span></li>)}</ul> : <p className="property-not-provided">Not provided</p>}</section>}
    {!hidden.has('furnishingItems') && property.type !== 'Plot' && values.furnishing !== 'Unfurnished' && <section className="property-specs-group"><h3>Included furnishings</h3><ul className="property-feature-tags">{furnishings.map(item => <li key={item}><PropertyIcon name="check"/>{item}</li>)}</ul>{furnishings.length === 0 && <p className="property-not-provided">Not provided</p>}</section>}
  </section>;
}
