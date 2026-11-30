import { useState } from 'react';
import { POTS } from '@/lib/gardenDecor';
import { useStore } from '@/store/useStore';
export function GardenDecorControls({slot,pro,onUpgrade}:{slot:number;pro:boolean;onUpgrade:()=>void}) {
 const decor=useStore(s=>s.gardenDecor); const save=useStore(s=>s.setGardenDecor);
 const name=decor[`name:${slot}`]?.value ?? ''; const [draft,setDraft]=useState(name);
 return <div className="space-y-2 text-left">
  <form className="flex gap-1" onSubmit={e=>{e.preventDefault();save(`name:${slot}`,draft);}}>
   <input aria-label="Plant name" placeholder="Name your plant" maxLength={40} value={draft} onChange={e=>setDraft(e.target.value)} className="min-w-0 flex-1 rounded-md border bg-background px-2 py-1 text-xs"/>
   <button type="submit" className="text-xs text-primary">Save</button>
  </form>
  <div className="flex flex-wrap gap-2" aria-label="Plant pots">{POTS.map(p=><button key={p.id} type="button" title={p.name+(p.pro&&!pro?' (Pro)':'')} aria-label={p.name+(p.pro&&!pro?' (Pro)':'')} aria-pressed={(decor[`pot:${slot}`]?.value??'terracotta')===p.id} onClick={()=>p.pro&&!pro?onUpgrade():save(`pot:${slot}`,p.id)} className="h-7 w-7 rounded-full border border-foreground/30 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2" style={{background:p.color}}>{p.pro&&!pro&&<span className="text-xs text-white drop-shadow">&#128274;</span>}</button>)}</div>
 </div>;
}
