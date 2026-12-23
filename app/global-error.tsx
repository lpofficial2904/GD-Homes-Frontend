'use client';
export default function GlobalError({retry}:{error:unknown;retry:()=>void}){return <html lang="en-IN"><body><main><h1>GD Homes is temporarily unavailable.</h1><p>Please try again in a moment.</p><button onClick={retry}>Try again</button></main></body></html>;}
