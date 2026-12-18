'use client';
import { recordLead } from '@/lib/lead-events';
import Link from 'next/link';
import { FindHomeLink } from './find-home-link';
import { SiteFooter } from './site-footer';
import { BrandLogo } from './brand-logo';
import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react';
import { photos, seedProperties, type Property } from '@shared/properties';
import { LuxuryHero } from './hero';
import { HomeCategories } from './home-categories';
import { useSavedProperties } from '@/lib/saved-properties';
import { PropertySearch } from './property-search';
import { ListingStudio } from './listing-studio';
import { searchProperties } from '@shared/nearby';
import { matchesLocality, propertyLocalities } from '@shared/property-localities';
import { getCurrentCoordinates, isFreshLocation, type Coordinates } from '@/lib/geolocation';
import { NearbySummary } from './nearby-summary';
import { isJaipurCity } from '@shared/service-area';
import { PropertyImage } from './property-image';
import { HomePropertyCard } from './home-property-card';
import { MobileNavigationPanel } from './mobile-navigation';

function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
 const paths: Record<string, ReactNode> = {
 home: <><path d="m3 10 9-7 9 7v11H3Z"/><path d="M9 21v-8h6v8"/></>,
 heart: <path d="M20 4a5.5 5.5 0 0 0-8 1 5.5 5.5 0 0 0-8-1c-3 3-2 6 0 8l8 9 8-9c2-2 3-5 0-8Z"/>,
 pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
 search: <><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></>,
 bed: <><path d="M3 18V6m18 12V9M3 15h18M3 9h8v6m0-6h7a3 3 0 0 1 3 3M3 18v3m18-3v3"/></>,
 area: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 8l8 8m-8 0 8-8"/>,
 bath: <path d="M3 12h18v3a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm2 0V5a3 3 0 0 1 6 0"/>,
 plus: <path d="M12 5v14M5 12h14"/>, close: <path d="m6 6 12 12M6 18 18 6"/>, menu: <path d="M4 6h16M4 12h16M4 18h16"/>, check: <path d="m5 12 4 4L19 6"/>, key: <><circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-4-4 3-3m-6 0 3-3"/></>
 };
 return <svg aria-hidden="true" width="20" height="20" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.home}</svg>;
}
function Logo() { return <Link href="/" aria-label="GD Homes home" className="brand-home-link"><BrandLogo priority/></Link>; }
const primary = 'inline-flex items-center justify-center gap-2 luxury-button rounded-lg bg-navy px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#234e40]';
function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
 return <PropertyImage src={src} alt={alt} width={650} height={430} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" loading="lazy" decoding="async" className={className}/>;
}
export default function Home({ seoContent, initialProperties = seedProperties, initialError = '' }: { seoContent?: ReactNode; initialProperties?: Property[]; initialError?: string }) {
 const [properties, setProperties] = useState<Property[]>(initialProperties);
 const [purpose, setPurpose] = useState('All');
 const [searchPurpose, setSearchPurpose] = useState('Buy');
 const locationRevision = useRef(0);
 const [locationBusy, setLocationBusy] = useState(false); const [searchBusy, setSearchBusy] = useState(false);
 const [searchOrigin, setSearchOrigin] = useState<Coordinates | null>(null);
 const [appliedOrigin, setAppliedOrigin] = useState<Coordinates | null>(null);
 const [radius, setRadius] = useState(10); const [nearbyOnly, setNearbyOnly] = useState(false); const [nearbyArea, setNearbyArea] = useState('');
 const [selectedLocality, setSelectedLocality] = useState('');
 const [query, setQuery] = useState(''); const [appliedQuery, setAppliedQuery] = useState('');
 const [type, setType] = useState('All'); const [searchType, setSearchType] = useState('All');
 const [budget, setBudget] = useState('All'); const [appliedBudget, setAppliedBudget] = useState('All');
 const [sort, setSort] = useState('recommended'); const [saved, setSaved] = useSavedProperties();
 const [onlySaved, setOnlySaved] = useState(false); const [expanded, setExpanded] = useState(true);
 const [menu, setMenu] = useState(false); const [listing, setListing] = useState(false);
 const [busy, setBusy] = useState(false); const [error, setError] = useState('');
 const [loadError, setLoadError] = useState(initialError); const [toast, setToast] = useState('');
 useEffect(() => {
  let stopped = false;
  let request: AbortController | null = null;
  const refresh = () => {
   request?.abort(); request = new AbortController(); const controller = request;
   fetch('/api/properties', { cache: 'no-store', signal: controller.signal }).then(async response => {
    if (!response.ok) throw new Error();
    const data: Property[] = await response.json();
    if (!stopped && !controller.signal.aborted) { setProperties(data.filter(property => isJaipurCity(property.city))); setLoadError(''); }
   }).catch(() => { if (!stopped && !controller.signal.aborted) setLoadError('Listings could not be refreshed. Showing the previously loaded collection. Refresh to retry.'); });
  };
  refresh(); window.addEventListener('gd-catalogue-updated', refresh);
  return () => { stopped = true; request?.abort(); window.removeEventListener('gd-catalogue-updated', refresh); };
 }, []);
 useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 5000); return () => clearTimeout(timer); }, [toast]);
 function scroll() { document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' }); }
 function browse(p = 'All', city = '') { setSelectedLocality(city); locationRevision.current++; const point = city ? null : searchOrigin; setSearchOrigin(point); setAppliedOrigin(point); setNearbyOnly(false); setNearbyArea(''); setQuery(city || (point ? query : '')); setPurpose(p); setAppliedQuery(city); setAppliedBudget('All'); setSort('recommended'); setType('All'); setOnlySaved(false); setExpanded(true); setMenu(false); scroll(); }
 function openListing() { setError(''); setListing(true); setMenu(false); }
 function save(id: string) { const next = saved.includes(id) ? saved.filter(s => s !== id) : [...saved, id]; setSaved(next); }
 async function search(e: FormEvent) {
  e.preventDefault(); if (locationBusy || searchBusy) return;
  const revision = locationRevision.current;
  let point = searchOrigin;
  if (point && !isFreshLocation(point)) {
   setSearchBusy(true);
   try { point = await getCurrentCoordinates(); if (revision !== locationRevision.current) { setSearchBusy(false); return; } setSearchOrigin(point); }
   catch (error) { if (revision !== locationRevision.current) { setSearchBusy(false); return; } setToast(error instanceof Error ? error.message : 'Unable to refresh your current location. Please retry Detect.'); setSearchBusy(false); return; }
   setSearchBusy(false);
  }
  setSelectedLocality(''); setAppliedOrigin(point); setNearbyArea(''); setPurpose(searchPurpose); setAppliedQuery(point ? '' : query.trim()); setType(searchType); setAppliedBudget(budget); setOnlySaved(false); setExpanded(true); scroll();
 }
 function detectNearby(point: Coordinates) { setSelectedLocality(''); locationRevision.current++; setSearchOrigin(point); setAppliedOrigin(point); setNearbyArea(''); setAppliedQuery(''); setNearbyOnly(false); setOnlySaved(false); setExpanded(true); setSort('recommended'); }
 function manualLocation() { locationRevision.current++; setSearchOrigin(null); setAppliedOrigin(null); setNearbyArea(''); }
 function clearNearby() { manualLocation(); setQuery(''); setAppliedQuery(''); }
 async function publishListing(draft: Record<string, string>) {
  setBusy(true); setError('');
  try {
   const response = await fetch('/api/properties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
   const data = await response.json(); if (!response.ok) throw new Error(data.error);
   recordLead('listing_submitted', { propertyId: data.id, purpose: draft.purpose }); setProperties(previous => [data, ...previous]); setListing(false); setToast('Your property has been listed successfully.'); browse();
  } catch (error) { setError(error instanceof Error ? error.message : 'Unable to publish. Please try again.'); } finally { setBusy(false); }
 }
 const locations = propertyLocalities(properties);
 const matches = searchProperties(selectedLocality ? properties.filter(property => matchesLocality(property, selectedLocality)) : properties, { purpose, type, query: selectedLocality ? '' : appliedQuery, budget: appliedBudget, sort, origin: appliedOrigin, radiusKm: radius, savedIds: saved, onlySaved, includeAllByDistance: !nearbyOnly });
 const nearbyAreas = appliedOrigin ? [...new Set(matches.filter(property => property.distanceKm !== undefined).map(property => property.locality))] : [];
 const filtered = matches.filter(property => !appliedOrigin || !nearbyArea || property.locality === nearbyArea);
 const visible = expanded ? filtered : filtered.slice(0, 3);
 const unmappedCount = appliedOrigin ? filtered.filter(property => property.distanceKm === undefined).length : 0;
 return <>
 <div className="hidden bg-navy px-6 py-2.5 text-xs tracking-wide text-white/75 md:block"><div className="mx-auto flex max-w-7xl justify-between"><span>Considered homes. Extraordinary living.</span><span className="flex items-center gap-2"><Icon name="pin" className="h-3.5 w-3.5"/> Discover homes in Jaipur</span></div></div>
 <header className="home-header sticky top-0 z-30 border-b border-[#dddcd1]/60 bg-[#fcfbf7]/95 backdrop-blur-lg"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 lg:px-8"><Logo/><nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-medium lg:flex"><FindHomeLink className="hover:text-gold">Find Your Home</FindHomeLink><Link href="/sell-property-in-jaipur" className="hover:text-gold">Sell With Us</Link><Link href="/rent-property-in-jaipur" className="hover:text-gold">Homes for Rent</Link><Link href="/about-gd-homes" className="hover:text-gold">Our Story</Link><Link href="/contact-gd-homes" className="hover:text-gold">Connect With Us</Link></nav><div className="flex items-center gap-3"><button aria-label={`Saved properties: ${saved.length}`} onClick={() => { browse(); setOnlySaved(true); }} className="relative rounded-full p-2 hover:bg-cream"><Icon name="heart"/>{saved.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-gold px-1.5 text-[10px] text-white">{saved.length}</span>}</button><button onClick={openListing} className={`${primary} home-header-list-button hidden sm:inline-flex`}><Icon name="plus" className="h-4 w-4"/> List your property</button><button onClick={() => setMenu(!menu)} aria-label="Toggle navigation" aria-haspopup="dialog" aria-expanded={menu} className="p-2 lg:hidden"><Icon name={menu ? 'close' : 'menu'}/></button></div></div></header>
 {menu && <MobileNavigationPanel close={() => setMenu(false)} onList={openListing} home/>}
 <main>
 <LuxuryHero onExplore={() => browse()} onList={openListing}/>
 <PropertySearch locations={locations} purpose={searchPurpose} setPurpose={setSearchPurpose} query={query} setQuery={setQuery} type={searchType} setType={setSearchType} budget={budget} setBudget={setBudget} onSearch={search} onSell={openListing} onCity={city => browse('All', city)} origin={searchOrigin} onDetected={detectNearby} onManualLocation={manualLocation} radius={radius} setRadius={value => { setRadius(value); setNearbyArea(''); }} clearNearby={clearNearby} locationBusy={locationBusy} searchBusy={searchBusy} onLocatingChange={setLocationBusy} nearbyOnly={nearbyOnly} setNearbyOnly={setNearbyOnly}/>
 <section id="properties" className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="eyebrow text-gold">Discover something exceptional</p><h2 className="editorial mt-3 text-4xl sm:text-[44px]">{onlySaved ? 'Your saved homes' : appliedOrigin ? 'Nearby first. More possibilities below.' : 'A collection to come home to.'}</h2><p className="mt-3 text-sm leading-6 text-slate-500">{onlySaved ? 'A little collection of your favourite possibilities.' : 'Beautiful spaces. Inspiring locations. Find the one that feels like you.'}</p></div><div className="flex w-fit shrink-0 gap-1 rounded-lg border border-slate-200 bg-white p-1">{['All', 'Buy', 'Rent'].map(tab => <button key={tab} onClick={() => { setPurpose(tab); setAppliedBudget('All'); }} className={`rounded-md px-5 py-2.5 text-sm ${purpose === tab ? 'bg-navy text-white' : 'text-slate-500 hover:bg-cream'}`}>{tab === 'All' ? 'All properties' : `For ${tab.toLowerCase()}`}</button>)}</div></div>
 {(expanded || onlySaved) && <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-[#efefe6] p-4"><p className="text-sm">{filtered.length} properties found{appliedOrigin && <>{nearbyOnly ? ` within ${radius} km of your current location` : ' - nearest properties first'}</>}{appliedQuery && ` for “${appliedQuery}”`} <button className="ml-3 underline underline-offset-4" onClick={() => browse()}>Clear filters</button></p><select aria-label="Sort properties" value={sort} onChange={e => setSort(e.target.value)} className="rounded bg-white p-2 text-sm"><option value="recommended">{appliedOrigin ? 'Nearest first' : 'Recommended'}</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>}
 {appliedOrigin && <NearbySummary nearbyOnly={nearbyOnly} setNearbyOnly={setNearbyOnly} radius={radius} setRadius={setRadius} areas={nearbyAreas} selectedArea={nearbyArea} setArea={setNearbyArea}/>}
 {appliedOrigin && <p className="mt-4 text-sm leading-6 text-slate-500">Distances use each property&apos;s saved map pin and are straight-line estimates.{!nearbyOnly && unmappedCount > 0 && ` ${unmappedCount} listings do not have a map pin yet and appear after mapped properties.`}</p>}
 {loadError && <p role="alert" className="mt-5 rounded bg-amber-50 p-3 text-sm text-amber-900">{loadError}</p>}
 <div className="signature-property-grid">{visible.map(p => <HomePropertyCard key={p.id} property={p} saved={saved.includes(p.id)} onSave={() => save(p.id)}/>)}</div>
 {filtered.length === 0 && <div className="mt-8 rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center"><Icon name="search" className="mx-auto h-10 w-10 text-gold"/><h3 className="editorial mt-5 text-3xl">{appliedOrigin && nearbyOnly ? 'No matching homes in this radius yet.' : 'A fresh search, a new possibility.'}</h3><p className="mt-3 text-slate-500">{onlySaved ? 'Tap the heart on a property to save it here.' : appliedOrigin && nearbyOnly ? 'Increase the radius or switch off Only nearby to include all matching listings.' : 'Try a different location or a wider budget.'}</p><div className="mt-6 flex flex-wrap justify-center gap-3">{appliedOrigin && nearbyOnly && radius < 50 && <button onClick={() => { setRadius(value => Math.min(50, value < 10 ? 10 : value < 25 ? 25 : 50)); setNearbyArea(''); }} className={primary}>Expand radius</button>}<button onClick={() => browse()} className={primary}>Explore all homes</button></div></div>}
 {!expanded && filtered.length > 3 && <div className="mt-10 text-center"><button onClick={() => setExpanded(true)} className="inline-flex items-center gap-3 rounded-md border border-navy/30 px-7 py-3.5 text-sm font-semibold hover:bg-navy hover:text-white">Explore all properties <Icon name="plus" className="h-4 w-4"/></button></div>}</section>
 <HomeCategories choose={category => { browse(); setType(category); }}/>
 <section className="border-y border-[#e5e5da] bg-[#efefe6] py-16 lg:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="eyebrow text-gold">Places with possibility</p><h2 className="editorial mt-3 text-4xl">Find your neighbourhood in Jaipur.</h2></div><p className="max-w-xs text-sm leading-6 text-slate-500">From established neighbourhoods to a fresh start. Discover your corner of the Pink City.</p></div><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[{ slug: 'mansarovar', city: 'Mansarovar', label: 'Space for everyday living', image: photos.house }, { slug: 'vaishali-nagar', city: 'Vaishali Nagar', label: 'A place to put down roots', image: photos.villa }, { slug: 'jagatpura', city: 'Jagatpura', label: 'Your next chapter starts here', image: photos.interior }, { slug: 'sanganer', city: 'Sanganer', label: 'A neighbourhood to call home', image: photos.living }].map(item => <Link key={item.city} href={`/jaipur/${item.slug}`} className="group relative h-60 overflow-hidden rounded-2xl text-left sm:h-80"><Photo src={item.image} alt={`Explore homes in ${item.city}`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"/><span className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/10 to-transparent"/><span className="absolute bottom-6 left-5 right-3 text-white"><span className="editorial block text-2xl sm:text-3xl">{item.city}</span><span className="mt-2 block text-xs text-white/75">{item.label}</span></span></Link>)}</div></div></section>
 <section id="why-us" className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:px-8 lg:py-24"><div className="relative"><Photo src={photos.interior} alt="Sunlit living space with natural finishes" className="h-[350px] w-full rounded-t-[120px] rounded-b-xl object-cover sm:h-[480px]"/><div className="absolute -bottom-5 right-4 flex max-w-[260px] items-center gap-4 rounded-lg bg-navy p-5 text-white shadow-xl"><Icon name="home" className="h-10 w-10 shrink-0 text-gold"/><span className="editorial text-xl leading-7">More than a property.<br/>A place to belong.</span></div></div><div><p className="eyebrow text-gold">Thoughtfully different</p><h2 className="editorial mt-4 text-4xl leading-tight sm:text-[46px]">A little more personal.<br/><span className="italic text-[#9a7546]">A lot more like home.</span></h2><p className="mt-5 max-w-lg text-base leading-7 text-slate-500">Finding a home is a personal journey. Discover your options, compare the details and take the next step with confidence.</p><div className="mt-8 space-y-6">{[{ icon: 'search', title: 'Your search, simplified', text: 'Filter by location, budget and property type to find what fits.' }, { icon: 'heart', title: 'Keep your favourites close', text: 'Save the homes you love and revisit them whenever you like.' }, { icon: 'key', title: 'A space for every chapter', text: 'Buy, rent or list your property in one thoughtfully designed place.' }].map(item => <div key={item.title} className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eeecdf] text-gold"><Icon name={item.icon}/></span><div><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{item.text}</p></div></div>)}</div></div></section>
 <section className="mx-auto mb-20 max-w-7xl px-5 lg:px-8"><div className="owner-banner relative overflow-hidden rounded-2xl bg-navy px-7 py-12 text-white sm:px-14 sm:py-16"><div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10"/><div className="pointer-events-none absolute -bottom-44 right-12 h-96 w-96 rounded-full border border-white/10"/><div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="eyebrow text-[#dec7a0]">For property owners</p><h2 className="editorial mt-4 text-4xl leading-tight sm:text-5xl">Your property. Someone&apos;s<br className="hidden sm:block"/> perfect new beginning.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-white/65">Put your home in the spotlight. List a property for sale or rent and help its next chapter find you.</p></div><button onClick={openListing} className={`${primary} w-fit shrink-0 bg-[#dfcba5] text-navy hover:bg-[#eedfc4]`}><Icon name="plus" className="h-4 w-4"/> List your property for free</button></div></div></section>
 {seoContent}
 </main>
 <SiteFooter/>
 {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-lg bg-navy p-4 text-sm text-white shadow-xl"><Icon name="check" className="shrink-0 text-gold"/>{toast}<button onClick={() => setToast('')} aria-label="Dismiss notification" className="ml-auto p-1"><Icon name="close" className="h-4 w-4"/></button></div>}
 {listing && <ListingStudio busy={busy} error={error} close={() => { if (!busy) setListing(false); }} publish={publishListing}/>}
 </>;
}
