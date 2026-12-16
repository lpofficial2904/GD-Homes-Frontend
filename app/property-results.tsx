'use client';
import { useId, useState } from 'react';
import { hasMapPoint } from '@shared/nearby';
import type { Property } from '@shared/properties';
import { initialPropertyFilters as initial, filterDetailedProperties, priceRangeError } from '@shared/property-filters';
import { NearbyPropertySuggestions } from './nearby-property-suggestions';
import { PropertyListingCard } from './property-listing-card';

export function PropertyResults({ properties }: { properties: Property[] }) {
  const [filters, setFilters] = useState(initial);
  const [locality, setLocality] = useState('All localities');
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const activeCount = Object.entries(filters).filter(([key, value]) => key !== 'sort' && value !== initial[key as keyof typeof initial]).length;
  const plotsOnly = properties.every(property => property.type === 'Plot');
  const rentalsOnly = properties.every(property => property.purpose === 'Rent');
  const salesOnly = properties.every(property => property.purpose === 'Buy');
  const budgetLabel = rentalsOnly ? 'Monthly rent' : salesOnly ? 'Total price' : 'Price / monthly rent';
  const nearbyOrigin = locality === 'All localities' ? undefined : (properties.find(property => property.locality === locality && hasMapPoint(property)) || properties.find(property => property.locality === locality));
  const localities = [...new Set(properties.map(property => property.locality))].sort();
  function resetFilters() { setFilters(initial); setLocality('All localities'); }
  const priceError = priceRangeError(filters);
  const matches = filterDetailedProperties(properties.filter(property => locality === 'All localities' || property.locality === locality), filters);
  function select(key: 'bedrooms' | 'furnishing' | 'listedBy' | 'parking', label: string, options: string[]) {
    return <label>{label}<select value={filters[key]} onChange={event => setFilters(previous => ({ ...previous, [key]: event.target.value }))}>{options.map(option => <option key={option} value={option}>{key === 'bedrooms' && option !== 'Any' ? option === '0' ? 'Studio' : `${option} bedrooms` : option}</option>)}</select></label>;
  }
  return <><section className={`refined-property-filters${plotsOnly ? ' is-plots' : ''}`} aria-label="Filter property listings">
    <div className="refined-filter-heading"><p><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/></svg>Refine your search</p><span>Find the space that fits your life.</span></div>
    <label className="refined-filter-location">Location<div className="refined-location-control"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><select value={locality} onChange={event => setLocality(event.target.value)}><option>All localities</option>{localities.map(area => <option key={area}>{area}</option>)}</select></div></label>
    <button type="button" className="refined-filter-toggle" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(value => !value)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/></svg>{expanded ? 'Less' : 'Filters'}{activeCount > 0 && <span>{activeCount}</span>}</button>
    <div id={panelId} className="refined-filter-options" data-expanded={expanded}>
    <div className="refined-filter-fields">
    {!plotsOnly && select('bedrooms', 'Bedrooms', ['Any', '0', '1', '2', '3', '4+'])}
    {!plotsOnly && select('furnishing', 'Furnishing', ['Any', 'Unfurnished', 'Semi furnished', 'Fully furnished'])}
    {select('listedBy', 'Listed by', ['Any', 'Owner', 'Agent', 'Builder'])}
    {!plotsOnly && select('parking', 'Parking', ['Any', 'Available', 'No parking'])}
    <fieldset className="refined-filter-budget"><legend>{budgetLabel} <span>· INR</span></legend><div><input type="number" min={0} inputMode="numeric" placeholder="Min ₹" aria-label={`Minimum ${budgetLabel.toLowerCase()}`} aria-invalid={Boolean(priceError)} value={filters.minimum} onChange={event => setFilters(previous => ({ ...previous, minimum: event.target.value }))}/><span aria-hidden="true">—</span><input type="number" min={0} inputMode="numeric" placeholder="Max ₹" aria-label={`Maximum ${budgetLabel.toLowerCase()}`} aria-invalid={Boolean(priceError)} value={filters.maximum} onChange={event => setFilters(previous => ({ ...previous, maximum: event.target.value }))}/></div></fieldset>
    </div>
    <div className="refined-filter-actions"><button type="button" onClick={resetFilters}>Reset all</button><button type="button" onClick={() => setExpanded(false)}>Show {matches.length} properties <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button></div>
    </div>
    {priceError && <p className="refined-filter-error" role="alert">Enter a valid price range. Maximum must be at least the minimum.</p>}
  </section><div className="property-results-toolbar"><p aria-live="polite">{matches.length} of {properties.length} listings{(locality !== 'All localities' || Object.entries(filters).some(([key, value]) => value !== initial[key as keyof typeof initial])) && <button type="button" onClick={resetFilters}>Clear filters</button>}</p><label>Sort by<select value={filters.sort} onChange={event => setFilters(previous => ({ ...previous, sort: event.target.value }))}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
    {matches.length ? <div className="collection-card-grid">{matches.map(property => <PropertyListingCard key={property.id} property={property}/>)}</div> : <div className="property-results-empty"><h3 className="editorial">Let&apos;s widen the search.</h3><p>No listings match these details. Listings without a supplied specification are excluded when you filter for it.</p><button type="button" onClick={() => setFilters(initial)}>Reset filters</button></div>}
    {nearbyOrigin ? <NearbyPropertySuggestions current={nearbyOrigin} properties={properties}/> : <section className="nearby-property-section"><p className="eyebrow text-gold">Explore the neighbourhood</p><h2 className="editorial text-3xl mt-3">Find properties near your preferred location.</h2><p className="property-specs-disclaimer">Choose a locality in the Location filter above to see nearby listings from this category. Mapped suggestions use a property in that locality as the reference point.</p></section>}
  </>;
}
