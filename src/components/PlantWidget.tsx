import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { gardenProgress, PLANT_SECONDS } from '@/lib/garden';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const PlantWidget = () => {
  const reduced = useReducedMotion();
  const history = useStore(s => s.focusHistory);
  const { mature, progress, stage } = gardenProgress(history);
  const [limit, setLimit] = useState(24);
  const emoji = stage === 'Sapling' ? '🌿' : stage === 'Sprout' ? '🌱' : '🌰';
  const percent = progress / PLANT_SECONDS * 100;
  return (
    <Dialog onOpenChange={open => { if (!open) setLimit(24); }}>
      <DialogTrigger asChild>
        <button type="button" className="flex flex-col items-center gap-1 rounded-xl px-3 py-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open My Garden">
          <motion.span key={stage} className="text-4xl plant-sway" initial={reduced ? false : { scale: 0.8 }} animate={{ scale: 1 }} aria-hidden="true">{emoji}</motion.span>
          <span className="text-xs text-muted-foreground">{stage} · {Math.floor(progress / 60)}/120 min</span>
          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></span>
          <span className="text-xs font-medium text-primary">My Garden</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>My focus garden</DialogTitle>
          <DialogDescription>Every completed focus session helps your garden grow. Your plants never wither.</DialogDescription>
        </DialogHeader>
        <section className="rounded-xl bg-muted/50 p-4 text-center space-y-2">
          <div className="text-5xl" aria-hidden="true">{emoji}</div>
          <h3 className="font-medium">{stage}</h3>
          <div role="progressbar" aria-label="Current plant growth" aria-valuemin={0} aria-valuemax={120} aria-valuenow={Math.floor(progress / 60)} className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></div>
          <p className="text-xs text-muted-foreground">{Math.floor(progress / 60)} of 120 focus minutes · {Math.ceil((PLANT_SECONDS - progress) / 60)} min to maturity</p>
          <p className="text-xs text-muted-foreground">Sprout at 25 min · Sapling at 60 min</p>
        </section>
        <section className="space-y-3">
          <h3 className="font-medium">Your collection · {mature} grown</h3>
          {mature === 0 ? <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">Your first plant will appear here after 120 completed focus minutes.</p> : <div className="grid grid-cols-3 gap-2">{Array.from({ length: Math.min(mature, limit) }, (_, i) => <div key={i} className="rounded-xl bg-muted/50 p-3 text-center"><span className="text-3xl" aria-hidden="true">🪴</span><p className="text-xs text-muted-foreground">Plant {i + 1}</p></div>)}</div>}
          {mature > limit && <button type="button" className="text-sm text-primary hover:underline" onClick={() => setLimit(n => n + 24)}>Show more</button>}
        </section>
        <p className="text-xs text-muted-foreground">Growth uses recorded completed sessions. Earlier aggregate statistics are preserved separately.</p>
      </DialogContent>
    </Dialog>
  );
};
export default PlantWidget;
