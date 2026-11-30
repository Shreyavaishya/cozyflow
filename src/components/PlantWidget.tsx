import { ENVIRONMENTS, POTS, maturityDates } from '@/lib/gardenDecor';
import { GardenDecorControls } from '@/components/GardenDecorControls';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { gardenProgress, PLANT_SECONDS, PLANTS, plantFor } from '@/lib/garden';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

import { PlantArt } from '@/components/PlantArt';
import { useProStore } from '@/store/useProStore';

const PlantWidget = () => {
  const reduced = useReducedMotion();
  const history = useStore(s => s.focusHistory);
  const { mature, progress, stage } = gardenProgress(history);
  const [limit, setLimit] = useState(24);
  const choices = useStore(s => s.gardenChoices);
  const choose = useStore(s => s.choosePlant);
  const pro = useProStore(s => s.isPro);
  const upgrade = useProStore(s => s.openUpgrade);
  const [open, setOpen] = useState(false);
  const plant = plantFor(choices, mature);
  const name = PLANTS.find(p => p.id === plant)?.name;
  const canChoose = progress === 0 && !choices[mature];
  const decor = useStore(s => s.gardenDecor);
  const saveDecor = useStore(s => s.setGardenDecor);
  const [editing, setEditing] = useState<number | null>(null);
  const favorite = decor.favorite?.value;
  const favoriteSlot = favorite && Number(favorite) < mature ? Number(favorite) : null;
  const pot = (slot: number) => POTS.find(p => p.id === decor[`pot:${slot}`]?.value)?.color;
  const environment = ENVIRONMENTS.find(e => e.id === decor.environment?.value) ?? ENVIRONMENTS[0];
  const dates = open ? maturityDates(history, limit) : [];
  const onUpgrade = () => { setOpen(false); upgrade(); };
  const percent = progress / PLANT_SECONDS * 100;
  return (
    <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) { setLimit(24); setEditing(null); } }}>
      <DialogTrigger asChild>
        <button type="button" className="flex flex-col items-center gap-1 rounded-xl px-3 py-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open My Garden">
          <motion.span key={stage} className="block w-14" initial={reduced ? false : { scale: 0.8 }} animate={{ scale: 1 }} aria-hidden="true"><PlantArt plant={favoriteSlot === null ? plant : plantFor(choices, favoriteSlot)} stage={favoriteSlot === null ? stage : "Mature"} potColor={pot(favoriteSlot ?? mature)}/></motion.span>
          <span className="text-xs text-muted-foreground">{stage} · {Math.floor(progress / 60)}/120 min</span>
          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></span>
          <span className="text-xs font-medium text-primary">My Garden</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] sm:max-w-xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>My focus garden</DialogTitle>
          <DialogDescription>Every completed focus session helps your garden grow. Your plants never wither.</DialogDescription>
        </DialogHeader>
        <section className="rounded-xl bg-muted/50 p-4 text-center space-y-2">
          <motion.div key={`${plant}-${stage}`} initial={reduced ? false : { opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto w-32"><PlantArt plant={plant} stage={stage} potColor={pot(mature)}/></motion.div>
          <h3 className="font-medium">{decor[`name:${mature}`]?.value || name} · {stage}</h3>
          <GardenDecorControls key={mature} slot={mature} pro={pro} onUpgrade={onUpgrade}/>
          <div role="progressbar" aria-label="Current plant growth" aria-valuemin={0} aria-valuemax={120} aria-valuenow={Math.floor(progress / 60)} className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></div>
          <p className="text-xs text-muted-foreground">{Math.floor(progress / 60)} of 120 focus minutes · {Math.ceil((PLANT_SECONDS - progress) / 60)} min to maturity</p>
          <p className="text-xs text-muted-foreground">Sprout at 25 min · Sapling at 60 min</p>
        </section>
        <section className="space-y-2">
          <h3 className="font-medium">Plant nursery</h3>
          <p className="text-xs text-muted-foreground">{canChoose ? 'Choose a plant before your next focus session. Your choice is final for this plant.' : 'Your current plant is set. Choose another when it matures.'}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PLANTS.map(p => <button key={p.id} type="button" disabled={(!p.pro || pro) && !canChoose} onClick={() => { if (p.pro && !pro) { setOpen(false); upgrade(); } else choose(p.id); }} className={`rounded-xl border p-2 text-center hover:bg-muted/50 disabled:opacity-70 ${p.id === plant ? 'border-primary' : 'border-border'}`}>
              <PlantArt plant={p.id} className="mx-auto w-16"/>
              <span className="block text-sm font-medium">{p.name}</span>
              <span className="text-xs text-muted-foreground">{p.pro ? (pro ? 'Pro' : 'Unlock with Pro') : 'Free'}</span>
            </button>)}
          </div>
        </section>
        <section className="space-y-3">
          <h3 className="font-medium">Your collection · {mature} grown</h3>
          <div className="grid grid-cols-2 gap-2">{ENVIRONMENTS.map(e=><button type="button" key={e.id} aria-pressed={environment.id===e.id} onClick={()=>e.pro&&!pro?onUpgrade():saveDecor('environment',e.id)} className="rounded-lg border p-2 text-xs aria-pressed:ring-2 aria-pressed:ring-primary"><span className="block h-8 rounded mb-1" style={{background:e.background}}/>{e.name}{e.pro&&!pro?' · Pro':''}</button>)}</div>
          {mature === 0 ? <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">Your first plant will appear here after 120 completed focus minutes.</p> : <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl p-2" style={{background:environment.background}}>{Array.from({ length: Math.min(mature, limit) }, (_, i) => <div key={i} className="rounded-xl bg-background/90 p-3 text-center"><PlantArt plant={plantFor(choices, i)} potColor={pot(i)} className="mx-auto w-20 max-w-full"/><div className="h-1 rounded-full bg-primary/20 mb-2"/><p className="text-xs text-muted-foreground">{decor[`name:${i}`]?.value || PLANTS.find(p => p.id === plantFor(choices, i))?.name} · {i + 1}</p>
          {Number.isFinite(dates[i]) && <p className="text-xs text-muted-foreground">{new Date(dates[i]).toLocaleDateString()}</p>}
          <div className="flex flex-wrap justify-center gap-2 mt-2"><button type="button" className="text-xs text-primary" onClick={()=>setEditing(editing===i?null:i)}>{editing===i?'Done':'Customize'}</button><button type="button" aria-pressed={favorite===String(i)} className="text-xs text-primary" onClick={()=>saveDecor('favorite',favorite===String(i)?'':String(i))}>{favorite===String(i)?'Unfavorite':'Favorite'}</button></div>
          {editing===i&&<GardenDecorControls key={i} slot={i} pro={pro} onUpgrade={onUpgrade}/>}</div>)}</div>}
          {mature > limit && <button type="button" className="text-sm text-primary hover:underline" onClick={() => setLimit(n => n + 24)}>Show more</button>}
        </section>
        <p className="text-xs text-muted-foreground">Growth uses recorded completed sessions. Earlier aggregate statistics are preserved separately.</p>
      </DialogContent>
    </Dialog>
  );
};
export default PlantWidget;
