import Link from 'next/link';
import type { Property } from '@shared/properties';
import { formatDistance, type MapPoint } from '@shared/nearby';
import { neighbourhoodCards } from '@/lib/neighbourhood-cards';
import { PropertyImage } from './property-image';

export function HomeNeighbourhoods({ properties, origin, onSelect }: {
  properties: Property[]; origin: MapPoint | null; onSelect: (locality: string) => void;
}) {
  const cards = neighbourhoodCards(properties, origin);
  if (!cards.length) return null;
  return <section className="border-y border-[#dce7f5] bg-[#f5f9ff] py-16 lg:py-20">
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="eyebrow text-gold">Places with possibility</p><h2 className="editorial mt-3 text-4xl">Find your neighbourhood in Jaipur.</h2></div>
        <p className="max-w-xs text-sm leading-6 text-slate-500">{origin ? 'Locations with mapped listings nearest to you appear first. Explore the properties in each area.' : 'Discover homes and plots by locality. Explore the possibilities in your part of Jaipur.'}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map(card => <Link key={card.label} href={`/jaipur/properties?${new URLSearchParams({area:card.label})}`} onNavigate={event => { event.preventDefault(); onSelect(card.label); }} className="group relative h-72 overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0075d5] sm:h-80">
        <PropertyImage src={card.artwork || card.image} alt={card.artwork ? `Illustrative residential landscape for exploring ${card.label}` : `${card.propertyTitle}, listing in ${card.label}`} width={768} height={1024} sizes="(min-width:1024px) 25vw, 50vw" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"/>
        <span className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent"/>
        <span className="absolute left-3 top-3 rounded-full bg-[#f5f9ff]/95 px-3 py-1.5 text-[10px] font-medium text-navy">{card.artwork ? 'Illustrative view' : 'Listing image'}</span>
        <span className="absolute bottom-5 left-4 right-4 text-white"><span className="editorial block break-words text-[22px] leading-tight sm:text-3xl">{card.label}</span><span className="mt-2 block text-xs text-white/90">{card.count} {card.count === 1 ? 'property' : 'properties'} to explore{card.distance !== undefined && ` · From ${formatDistance(card.distance)} away`}</span><span className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#c7d9eb]">Explore this location <span aria-hidden="true">↗</span></span></span>
      </Link>)}</div>
      <p className="mt-4 text-xs leading-5 text-[#516a83]">Neighbourhood views are illustrative. Explore each location for available properties and their galleries.{origin && ' Distances use saved property map pins; locations without pins follow mapped locations.'}</p>
    </div>
  </section>;
}
