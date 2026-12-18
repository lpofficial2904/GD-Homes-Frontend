import type { Property } from '@shared/properties';
import { formatPrice } from '@shared/properties';
import { furnishingPrices } from '@shared/furnishing-prices';

export function PropertyFurnishingPrices({ property }: { property: Property }) {
  const options = furnishingPrices(property);
  if (!options.length) return null;
  return <section className="property-furnishing-prices" aria-label="Furnishing price options">
    <p>Choose your furnishing option</p>
    <dl>{options.map(option => <div key={option.label}><dt>{option.label}</dt><dd>{formatPrice(option.price)}</dd></div>)}</dl>
  </section>;
}
