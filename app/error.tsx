'use client';
export default function ErrorPage({retry}:{error:unknown;retry:()=>void}){return <main className="mx-auto max-w-3xl px-6 py-20"><h1 className="editorial text-3xl">We could not load this page.</h1><p className="my-5">Please retry. If the problem continues, contact GD Homes.</p><button className="rounded-xl bg-brand px-6 py-3 text-white" onClick={retry}>Try again</button></main>;}
