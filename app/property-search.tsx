'use client';
import type { FormEvent, ReactNode } from 'react';
import { formatPrice } from '@shared/properties';
import { CurrentLocation } from './current-location';
import type { Coordinates } from '@/lib/geolocation';
import Link from 'next/link';
import type { propertyLocalities } from '@shared/property-localities';

type Props = {
  purpose: string; setPurpose: (value: string) => void;
  query: string; setQuery: (value: string) => void;
  type: string; setType: (value: string) => void;
  budget: string; setBudget: (value: string) => void;
  onSearch: (event: FormEvent) => void;
  onSell: () => void; onCity: (city: string) => void;
  locations: ReturnType<typeof propertyLocalities>;
  origin: Coordinates | null; onDetected: (point: Coordinates) => void; onManualLocation: () => void;
  nearbyOnly: boolean; setNearbyOnly: (value: boolean) => void;
  radius: number; setRadius: (radius: number) => void; clearNearby: () => void;
  locationBusy: boolean; searchBusy: boolean; onLocatingChange: (busy: boolean) => void;
};

function SearchIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    home: <><path d="m3 10 9-7 9 7v11H3Z"/><path d="M9 21v-8h6v8"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    wallet: <><path d="M20 8H5a2 2 0 0 1 0-4h13v4M3 6v13a2 2 0 0 0 2 2h15V8M20 12h-5v5h5"/><path d="M16 14.5h.1"/></>,
    chevron: <path d="m7 10 5 5 5-5"/>,
  };
  return <svg aria-hidden="true" width="20" height="20" className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function PropertySearch(props: Props) {
  const budgets = props.purpose === 'Rent' ? [30000, 50000, 100000, 200000] : [5000000, 10000000, 30000000, 50000000, 100000000];
  return <section aria-label="Find a property" className="property-search relative z-10 mx-auto -mt-20 max-w-[1180px] px-5">
    <div className="overflow-hidden rounded-[20px] border border-[#e4e7df] bg-white shadow-[0_20px_65px_-25px_#102d2640]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef0e9] px-5 pb-4 pt-5 sm:px-7">
        <div className="inline-flex rounded-xl border border-[#e4e8de] bg-[#f4f6f0] p-1" aria-label="Property purpose">{['Buy', 'Rent', 'Sell'].map(tab => <button type="button" key={tab} aria-pressed={props.purpose === tab} onClick={() => { if (tab === 'Sell') props.onSell(); else { props.setPurpose(tab); props.setBudget('All'); } }} className={`min-w-[70px] rounded-lg px-5 py-2.5 text-sm font-semibold transition-all sm:min-w-[88px] ${props.purpose === tab ? 'bg-navy text-white shadow-sm' : 'text-[#6c776e] hover:bg-white hover:text-navy'}`}>{tab}</button>)}</div>
        <div className="hidden items-center gap-2.5 text-sm text-[#738073] sm:flex"><span className="text-gold"><SearchIcon name="home"/></span><span>Exclusively serving Jaipur</span></div>
      </div>
      <form onSubmit={props.onSearch} className="grid gap-3 p-5 sm:grid-cols-2 sm:gap-4 sm:px-7 sm:pb-5 sm:pt-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-start">
        <CurrentLocation query={props.query} setQuery={props.setQuery} onDetected={props.onDetected} onManual={props.onManualLocation} onLocatingChange={props.onLocatingChange}/>
        <label className="search-control group flex min-h-[78px] min-w-0 items-center gap-3 rounded-xl border border-[#e0e5da] bg-[#fbfcf8] px-4 py-3.5 transition-colors focus-within:border-gold focus-within:bg-white hover:border-[#b8c3b2]">
          <span className="hidden text-[#99753d] xl:block"><SearchIcon name="home"/></span><span className="block min-w-0 flex-1"><span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.13em] text-[#4d6353]">Property type</span><span className="relative block"><select value={props.type} onChange={e => props.setType(e.target.value)} className="block w-full min-w-0 appearance-none bg-transparent pr-6 text-base text-navy focus:outline-none sm:text-sm"><option value="All">All property types</option>{['Apartment', 'Villa', 'Independent House', 'Plot'].map(type => <option key={type}>{type}</option>)}</select><span className="pointer-events-none absolute right-0 top-0 text-[#77846f]"><SearchIcon name="chevron"/></span></span></span>
        </label>
        <label className="search-control group flex min-h-[78px] min-w-0 items-center gap-3 rounded-xl border border-[#e0e5da] bg-[#fbfcf8] px-4 py-3.5 transition-colors focus-within:border-gold focus-within:bg-white hover:border-[#b8c3b2]">
          <span className="hidden text-[#99753d] xl:block"><SearchIcon name="wallet"/></span><span className="block min-w-0 flex-1"><span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[.13em] text-[#4d6353]">Your budget</span><span className="relative block"><select value={props.budget} onChange={e => props.setBudget(e.target.value)} className="block w-full min-w-0 appearance-none bg-transparent pr-6 text-base text-navy focus:outline-none sm:text-sm"><option value="All">Any budget</option>{budgets.map(n => <option key={n} value={n}>Up to {formatPrice(n)}{props.purpose === 'Rent' ? '/mo' : ''}</option>)}</select><span className="pointer-events-none absolute right-0 top-0 text-[#77846f]"><SearchIcon name="chevron"/></span></span></span>
        </label>
        <button type="submit" disabled={props.locationBusy || props.searchBusy} className="inline-flex min-h-14 lg:min-h-[78px] items-center justify-center gap-2.5 rounded-xl bg-navy px-6 py-4 text-sm font-semibold text-white shadow-[0_6px_16px_-6px_#173c3060] hover:bg-[#28513f]"><SearchIcon name="search"/>{props.locationBusy || props.searchBusy ? 'Getting your location?' : 'Find my home'}</button>
      </form>
      {props.origin && <div className="mx-5 mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#d9e3d1] bg-[#f0f5eb] px-4 py-3 sm:mx-7"><span className="text-sm font-semibold text-navy">Nearest properties first</span><label className="flex items-center gap-2 text-xs text-[#63765a]"><input type="checkbox" checked={props.nearbyOnly} onChange={event => props.setNearbyOnly(event.target.checked)}/>Only nearby</label>{props.nearbyOnly && <label className="flex items-center gap-2 text-xs text-[#63765a]">Within<select value={props.radius} onChange={e => props.setRadius(Number(e.target.value))} className="rounded-lg border border-[#d1ddc7] bg-white px-3 py-2 text-sm text-navy">{[1, 3, 5, 10, 20, 25, 50].map(radius => <option key={radius} value={radius}>{radius} km</option>)}</select></label>}<span className="text-xs text-[#76866b]">{props.nearbyOnly ? 'Within your selected radius' : 'All matching properties included'}</span><button type="button" onClick={props.clearNearby} className="ml-auto text-xs font-semibold text-[#697c5e] underline underline-offset-4">Use city search</button></div>}
      {props.locations.length > 0 && <nav className="property-locality-links" aria-label="Browse listed property locations"><span>Explore by location</span>{props.locations.map(location => location.propertyIds.length === 1 ? <Link key={location.label} href={`/properties/${location.propertyIds[0]}`} aria-label={`View property in ${location.label}`}>{location.label}<small>1</small></Link> : <button type="button" key={location.label} onClick={() => props.onCity(location.label)} aria-label={`View ${location.propertyIds.length} properties in ${location.label}`}>{location.label}<small>{location.propertyIds.length}</small></button>)}</nav>}
    </div>
  </section>;
}
