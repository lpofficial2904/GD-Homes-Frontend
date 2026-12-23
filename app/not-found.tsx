import Link from 'next/link';
export default function NotFound() {
  return <main className="mx-auto max-w-3xl px-6 py-24"><p className="eyebrow text-gold">GD Homes Jaipur</p><h1 className="editorial mt-5 text-5xl">This address could not be found.</h1><p className="mt-6 text-base leading-7 text-slate-500">The page or property may have moved, or the link may be incorrect.</p><div className="mt-8 flex gap-4"><Link href="/" className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white">Back to home</Link><Link href="/properties" className="rounded-lg border border-navy/20 px-6 py-3 text-sm font-semibold">Explore Jaipur properties</Link></div></main>;
}
