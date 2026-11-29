import { useState } from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { useStore, toDateKey } from '@/store/useStore';
import { useProStore } from '@/store/useProStore';
import { weeklyReflection } from '@/lib/weeklyReflection';
import { fmtFocus } from '@/lib/format';

export default function WeeklyReflection() {
  const history = useStore(s => s.stats.dailyHistory);
  const sessions = useStore(s => s.focusHistory);
  const { isPro, openUpgrade } = useProStore();
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const week = weeklyReflection(history, now, isPro ? offset : 0);
  const previous = weeklyReflection(history, now, (isPro ? offset : 0) + 1);
  const first = week.days[0], last = week.days[6];
  const earliest = history.reduce((key, row) => row.date < key ? row.date : key, toDateKey(now));
  const hours = Array(24).fill(0) as number[];
  for (const session of sessions) {
    const date = new Date(session.endedAt), key = toDateKey(date);
    if (session.status === 'completed' && key >= first.key && key <= last.key) hours[date.getHours()] += session.seconds;
  }
  const peak = hours.indexOf(Math.max(...hours));
  const formatDate = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const metrics = [{ label: 'Focus time', value: fmtFocus(week.minutes) }, { label: 'Completed sessions', value: week.sessions }, { label: 'Active days', value: `${week.active}/7` }];
  return <section className="space-y-4 pb-2">
    <div><p className="text-xs text-muted-foreground">Your week in review</p><h3 className="text-lg font-semibold">Small steps, meaningful progress.</h3></div>
    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
      {isPro && <button type="button" aria-label="Previous week" disabled={first.key <= earliest} onClick={() => setOffset(n => n + 1)} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ChevronLeft size={16}/></button>}
      <span>{formatDate(first.date)} – {formatDate(last.date)}{(!isPro || offset === 0) && ' · In progress'}</span>
      {isPro && <button type="button" aria-label="Next week" disabled={offset === 0} onClick={() => setOffset(n => Math.max(0,n-1))} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ChevronRight size={16}/></button>}
    </div>
    <div className="grid grid-cols-2 gap-2">{metrics.map(m => <div key={m.label} className="rounded-xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">{m.label}</p><p className="text-xl font-semibold tabular-nums">{m.value}</p></div>)}</div>
    <div><h4 className="mb-2 text-sm font-medium">Your focus rhythm</h4><div className="flex h-28 items-end gap-2">{week.days.map(d => <div key={d.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.minutes} minutes`}><div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-md bg-primary/60" style={{height: `${Math.max(3, d.minutes / Math.max(1, ...week.days.map(x=>x.minutes)) * 100)}%`}} /></div><span className="text-[10px] text-muted-foreground">{d.date.toLocaleDateString(undefined,{weekday:'short'})}</span></div>)}</div></div>
    {isPro ? <div className="space-y-2 rounded-xl border border-border p-3 text-sm"><p>Previous full week: {fmtFocus(previous.minutes)}</p><p>{week.best.minutes > 0 ? `Most focused day: ${week.best.date.toLocaleDateString(undefined,{weekday:'long'})} (${fmtFocus(week.best.minutes)})` : 'No focus activity this week yet.'}</p><p>{hours[peak] > 0 ? `Top recorded session ending hour: ${String(peak).padStart(2,'0')}:00` : 'Not enough detailed session history for hourly insights.'}</p><p className="text-xs text-muted-foreground">Hourly insights use completed sessions recorded since Session History was introduced.</p></div> : <button type="button" onClick={openUpgrade} className="flex w-full items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-left"><Lock size={16} className="shrink-0 text-primary"/><span><span className="block text-sm font-medium text-primary">Explore weekly insights with Pro</span><span className="block text-xs text-muted-foreground">Previous weeks, comparisons and focus patterns</span></span></button>}
    <div className="rounded-xl bg-muted/50 p-3 text-sm"><p className="font-medium">A little encouragement</p><p className="text-muted-foreground">{week.active ? `You made time for focus on ${week.active} ${week.active === 1 ? 'day' : 'days'} this week. Every session counts.` : 'Your next focus session is a fresh start.'}</p></div>
  </section>;
}
