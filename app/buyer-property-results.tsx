'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Property } from '@shared/properties';
import { PropertyResults } from './property-results';

const categories = [
  { slug: 'all', label: 'All properties', type: '' },
  { slug: 'apartments', label: 'Flats & apartments', type: 'Apartment' },
  { slug: 'villas', label: 'Villas', type: 'Villa' },
  { slug: 'houses', label: 'Independent homes', type: 'Independent House' },
  { slug: 'plots', label: 'Land & plots', type: 'Plot' },
] as const;

export function BuyerPropertyResults({ properties }: { properties: Property[] }) {
  const [resetVersion, setResetVersion] = useState(0);
  useEffect(() => {
    const reset = () => setResetVersion(version => version + 1);
    window.addEventListener('gd-reset-buyer-filters', reset);
    return () => window.removeEventListener('gd-reset-buyer-filters', reset);
  }, []);
  const searchParams = useSearchParams();
  const active = categories.find(category => category.slug === searchParams.get('category')) || categories[0];
  const selected = active.type ? properties.filter(property => property.type === active.type) : properties;
  return <>
    <section className="buyer-property-categories" aria-label="Property categories">
      <div><p className="eyebrow text-gold">Find your kind of space</p><h3 className="editorial">Homes, land and new possibilities.</h3><p>Explore every property for sale, or choose a category.</p></div>
      <nav aria-label="Choose a property category">
        {categories.map(category => <Link key={category.slug} href={category.slug === 'all' ? '/buy-property-in-jaipur' : `/buy-property-in-jaipur?category=${category.slug}`} scroll={false} aria-current={active.slug === category.slug ? 'page' : undefined}>
          <span>{category.label}</span><strong>{category.type ? properties.filter(property => property.type === category.type).length : properties.length}</strong>
        </Link>)}
      </nav>
    </section>
    <PropertyResults key={`${active.slug}-${resetVersion}`} properties={selected}/>
  </>;
}
