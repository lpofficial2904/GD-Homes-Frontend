type Props = { radius: number; setRadius: (value: number) => void; areas: string[]; selectedArea: string; setArea: (value: string) => void };
export function NearbySummary(props: Props) {
  return <div className="mt-4 rounded-xl border border-[#dce6d3] bg-[#f1f5ed] p-4 text-sm text-[#5c7550]">
    <div className="flex flex-wrap items-center justify-between gap-3"><p>Distances use your device coordinates, not the detected city name.</p><label className="flex items-center gap-2">Radius<select aria-label="Nearby search radius" value={props.radius} onChange={e => { props.setRadius(Number(e.target.value)); props.setArea(''); }} className="rounded-lg border border-[#d5dfcd] bg-white p-2 text-sm text-navy">{[1,3,5,10,25,50].map(value => <option key={value} value={value}>{value} km</option>)}</select></label></div>
    {props.areas.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#dce6d3] pt-3"><span className="mr-1 text-xs font-semibold">Nearby areas with matching listings</span>{['', ...props.areas].map(area => <button key={area} onClick={() => props.setArea(area)} className={`rounded-full border px-3 py-1.5 text-xs ${props.selectedArea === area ? 'border-navy bg-navy text-white' : 'border-[#d3ddc9] bg-white'}`}>{area || 'All areas'}</button>)}</div>}
  </div>;
}
