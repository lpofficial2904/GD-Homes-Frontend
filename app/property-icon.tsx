import type { CSSProperties } from 'react';

const paths = {
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21V12h6v9"/></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  bed: <><path d="M3 18v3m18-3v3M3 18h18V11H3v7Zm2-7V5h14v6M7 8h3m4 0h3"/></>,
  bath: <><path d="M3 12h18M5 12V5a2 2 0 0 1 4 0v1m-5 6 1 6h14l1-6M7 18v3m10-3v3"/></>,
  area: <><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6"/></>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6"/>,
  message: <><path d="M20 4H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Z"/><path d="M7 8h10M7 12h7"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  gate: <><path d="M3 21V5h3v16M18 21V5h3v16M6 8h12M6 20h12M9 8v12m3-12v12m3-12v12M2 5h5m10 0h5"/></>,
  camera: <><path d="m3 5 15 4-2 7-13-4V5Zm13 10 4 2 2-6-4-1M6 14v5h6m-6 0v3"/><path d="M3 5 2 4"/></>,
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/></>,
  power: <path d="m13 2-8 12h6l-1 8 9-13h-7l1-7Z"/>,
  water: <><path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/></>,
  pipes: <><path d="M3 3h7v4H7v6h10V9h4v8H3V3ZM2 3h9M2 17h20M17 8h5"/><path d="M7 21h10"/></>,
  light: <><path d="M5 21h14M12 21V6a3 3 0 0 1 3-3h2M14 6h6l-1 4h-4l-1-4Z"/><path d="m15 13-1 2m5-2 1 2m-3-2v3"/></>,
  road: <><path d="m7 3-4 18h18L17 3M12 3v3m0 4v4m0 4v3"/></>,
  trees: <><path d="m8 3-5 7h3l-4 6h12l-4-6h3L8 3ZM8 16v5m-4 0h8M17 4a4 4 0 0 1 4 4 4 4 0 0 1-3 4v9m-3 0h6"/></>,
  play: <><path d="M3 21V6l4-3 4 3v15M3 8h8M6 11h2m-2 4h2m-2 4h2M11 9h4l2 7 5 5h-6l-5-9"/></>,
  temple: <><path d="M4 21h16M6 21v-9h12v9M4 12h16l-5-5H9l-5 5ZM12 7V2l4 2-4 2M10 21v-6h4v6"/></>,
  community: <><path d="M3 21h18M5 21V9h14v12M3 9l9-6 9 6M9 12v2m6-2v2m-5 7v-4h4v4"/></>,
  walk: <><circle cx="14" cy="4" r="2"/><path d="m9 9 4-2 3 5 4 1M12 8l-2 7-5 6m5-6 5 2 1 4M9 9l-3 4H3"/></>,
  car: <><path d="m4 10 2-6h12l2 6M3 10h18v9H3v-9Zm2 9v2m14-2v2M3 14h18"/><path d="M6 12h2m8 0h2"/></>,
  hall: <><path d="M3 21h18M4 9h16M5 9V6l7-3 7 3v3M7 9v12m5-12v12m5-12v12"/></>,
  lift: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18m-5-8 2-3 2 3m2 2 2 3 2-3"/></>,
  pool: <><path d="M3 19c2-3 4 3 6 0s4 3 6 0 4 3 6 0M6 16V5a2 2 0 0 1 4 0m4 11V5a2 2 0 0 1 4 0M6 9h8m-8 4h8"/></>,
  gym: <><path d="M7 12h10M3 8v8m4-10v12m10-12v12m4-10v8M3 12H1m22 0h-2"/></>,
  solar: <><circle cx="16" cy="6" r="3"/><path d="M16 1v1m5 4h2m-3-4 1-1M2 13h15l3 8H4l-2-8Zm4 0 2 8m4-8 2 8M3 17h15"/></>,
  recycle: <><path d="m8 5 4-3 4 6m-8-3 1 4-4-1m14 2 3 5-3 3h-5m5 0-2-3m2 3 2 3M10 19H4l-2-4 3-5m0 0 1 4m-1-4-4 1"/></>,
  facility: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h2m4 0h2m-8 4h2m4 0h2m-8 4h8"/></>,
  rainwater: <><path d="M7 10a4 4 0 1 1 7-4 3 3 0 1 1 3 4H7Z"/><path d="m7 13-1 2m6-2-1 2m6-2-1 2M4 18h16v3H4zM8 18v-2m8 2v-2"/></>,
  waterlines: <><path d="M3 4h8v5H8v7h8v-3h5v8H3V4Z"/><path d="M1.5 4h11M16 11.5h5M8 16v5"/><path d="M17 2s-2 2.3-2 3.8a2 2 0 0 0 4 0C19 4.3 17 2 17 2Z"/></>,
  borewell: <><path d="M4 20h16M7 20V7h10v13M5 7h14M8 3h8v4M12 7v13"/><path d="M17 11h4v4m-8-9 5-3M9 13H7m2 4H7"/></>,
  paving: <><path d="M6 3h12l3 18H3L6 3Z"/><path d="M5 8h14M4 14h16M12 3v5m-4 0v6m8-6v6m-4 0v7"/></>,
  demarcation: <><path d="M5 8V4h4m6 0h4v4m0 8v4h-4M9 20H5v-4"/><path d="m5 8 7 4 7-4m-7 4v8M5 4l7 4 7-4"/><circle cx="5" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
};

export function amenityIconName(amenity: string): keyof typeof paths {
  const rules: [RegExp, keyof typeof paths][] = [
    [/cctv|surveillance|camera/i, 'camera'], [/solar/i, 'solar'], [/street.*light|light.*street/i, 'light'],
    [/rain.*water|water.*harvest/i, 'rainwater'], [/bore\s*well/i, 'borewell'], [/water.*(?:pipe|line)|(?:pipe|line).*water/i, 'waterlines'],
    [/sewer|sewage|drain/i, 'pipes'], [/water/i, 'water'], [/electri|power|light facility/i, 'power'],
    [/security|guard|surveillance/i, 'shield'],
    [/play|child/i, 'play'], [/park(?!ing)|green|plant|garden/i, 'trees'], [/interlock|tile.*road/i, 'paving'], [/road/i, 'road'], [/gate|entrance|entry/i, 'gate'], [/temple|mandir/i, 'temple'],
    [/community|clubhouse/i, 'community'], [/walk|jog/i, 'walk'], [/car|parking/i, 'car'],
    [/lift|elevator/i, 'lift'], [/pool|swim/i, 'pool'], [/gym|fitness/i, 'gym'], [/compost|recycl/i, 'recycle'],
    [/hall/i, 'hall'], [/demarcation|boundary/i, 'demarcation'],
  ];
  return rules.find(([pattern]) => pattern.test(amenity))?.[1] || 'facility';
}
export function AmenityIcon({ amenity }: { amenity: string }) {
  const name = amenityIconName(amenity);
  const tone = ['water', 'waterlines', 'rainwater', 'borewell', 'pool', 'pipes'].includes(name) ? 'water' : ['trees', 'recycle', 'walk', 'play'].includes(name) ? 'nature' : ['power', 'solar', 'light', 'temple'].includes(name) ? 'gold' : 'jade';
  return <span className="amenity-glyph" data-tone={tone}><PropertyIcon name={name}/></span>;
}
export function PropertyIcon({ name, style, className }: { name: keyof typeof paths; style?: CSSProperties; className?: string }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={style} className={className}>{paths[name]}</svg>;
}
