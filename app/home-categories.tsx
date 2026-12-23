import {defaultWebsiteCategories,parseWebsiteCategories} from '@shared/website-content';
import {usePublicBusiness} from '@/lib/use-public-business';
export function HomeCategories({ choose }: { choose: (type: string) => void }) {
  const business=usePublicBusiness();
  const icons = [
    { name: 'Apartments', type: 'Apartment', detail: 'Elevated city living', path: 'M5 21V3h14v18M3 21h18M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-5h4v5' },
    { name: 'Private villas', type: 'Villa', detail: 'Space to be yourself', path: 'm2 12 10-9 10 9M5 10v11h14V10M9 21v-8h6v8M4 6V3h4' },
    { name: 'Independent homes', type: 'Independent House', detail: 'A world of your own', path: 'm3 10 7-6 7 6M5 9v12h11V9m0 4 5-4v12h-5M8 21v-6h5v6' },
    { name: 'Land & plots', type: 'Plot', detail: 'Build your own dream', path: 'm3 10 9-5 9 5v9l-9 4-9-4Zm0 0 9 5 9-5m-9 5v8M6 3v8m12-8v8' },
  ];
  let categories=defaultWebsiteCategories;
  try{categories=parseWebsiteCategories(business.categoriesJson);}catch{}
  const items=categories.filter(item=>item.enabled).map(item=>({...item,path:icons.find(icon=>icon.type===item.type)!.path}));
  if(!items.length)return null;
  return <section aria-label="Browse property types" className="mx-auto max-w-7xl px-5 pb-4 pt-12 lg:px-8 lg:pt-16"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-[#0065b3]">{business.categoryEyebrow}</p><h2 className="editorial mt-2 text-3xl sm:text-4xl">{business.categoryTitle}</h2></div><p className="max-w-xs text-sm leading-6 text-slate-500">{business.categoryIntro}</p></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">{items.map(item => <button key={item.type} onClick={() => choose(item.type)} className="category-tile group relative flex flex-col items-start gap-4 rounded-xl border border-[#dce7f5] bg-white p-5 text-left transition-all hover:-translate-y-1 hover:border-gold hover:bg-white hover:shadow-lg hover:shadow-navy/5 sm:flex-row sm:items-center"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5f9ff] text-[#0065b3]"><svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d={item.path}/></svg></span><span><span className="block text-sm font-semibold text-navy">{item.name}</span><span className="mt-1.5 block text-xs leading-5 text-[#516a83]">{item.detail}</span></span></button>)}</div></section>;
}
