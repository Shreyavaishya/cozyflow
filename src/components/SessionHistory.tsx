import { lazy, Suspense, useState } from 'react';
import { History, Lock, ChevronRight, CheckCircle2, SkipForward } from 'lucide-react';
import { useStore, toDateKey } from '@/store/useStore';
import { useProStore } from '@/store/useProStore';

const DatePicker = lazy(() => import('@/components/DatePicker'));

export default function SessionHistory() {
  const history = useStore(s => s.focusHistory);
  const { isPro, openUpgrade } = useProStore();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [limit, setLimit] = useState(10);
  const rows = [...history].filter(r => { const d = toDateKey(new Date(r.endedAt)); return !isPro || ((!from || d >= from) && (!to || d <= to)); }).sort((a,b) => b.endedAt-a.endedAt);
  const completed = rows.filter(r => r.status === 'completed');
  const hours = Array.from({length:24}, (_,h) => ({h, seconds: completed.filter(r => new Date(r.endedAt).getHours() === h).reduce((n,r) => n+r.seconds,0)})).sort((a,b)=>b.seconds-a.seconds);
  const exportCsv = () => {
    if (!isPro) return;
    const cell = (v: string) => '"' + (/^[\s]*[=+\-@]/.test(v) || /^[\t\r\n]/.test(v) ? "'"+v : v).replace(/"/g,'""') + '"';
    const csv = ['Ended at,Seconds,Status,Task', ...rows.map(r => [new Date(r.endedAt).toISOString(), String(r.seconds), r.status, r.task ?? ''].map(cell).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download='cozyflow-sessions.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section className="space-y-4 pb-2">
    <h3 className="text-base font-semibold">Session history</h3>
    <p className="text-xs text-muted-foreground">Detailed history starts with this update. Earlier statistics are preserved.</p>
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Completed</p><p className="text-xl font-semibold tabular-nums">{completed.length}</p></div>
      <div className="rounded-xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Focus minutes</p><p className="text-xl font-semibold tabular-nums">{Math.round(completed.reduce((n,r)=>n+r.seconds,0)/60)}</p></div>
    </div>
    {isPro ? <div className="space-y-2 text-sm"><div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">From</span>
        <Suspense fallback={<span className="block rounded-xl bg-muted/50 px-2.5 py-2 text-xs">Start date</span>}><DatePicker value={from} onChange={value => { setFrom(value); setLimit(10); }} placeholder="Start date" ariaLabel="Filter from date" /></Suspense>
      </div>
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">To</span>
        <Suspense fallback={<span className="block rounded-xl bg-muted/50 px-2.5 py-2 text-xs">End date</span>}><DatePicker value={to} onChange={value => { setTo(value); setLimit(10); }} placeholder="End date" ariaLabel="Filter to date" /></Suspense>
      </div>
      {(from || to) && <button type="button" className="px-2 py-2 text-xs text-primary hover:underline" onClick={() => { setFrom(''); setTo(''); setLimit(10); }}>Clear filters</button>}
    </div><p>{hours[0].seconds>0 ? `Most focus time by session ending hour: ${String(hours[0].h).padStart(2,'0')}:00` : 'No completed sessions in this range.'}</p><button className="text-primary underline" onClick={exportCsv}>Export CSV</button></div> : <button type="button" className="flex w-full items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-left hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring" onClick={openUpgrade}><Lock size={16} className="shrink-0 text-primary"/><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-primary">Explore history with Pro</span><span className="block text-xs text-muted-foreground">Date filters, focus patterns and CSV export</span></span><ChevronRight size={16} className="shrink-0 text-primary"/></button>}
    {rows.length===0 && <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center"><div className="rounded-full bg-muted p-3 text-muted-foreground"><History size={22}/></div><p className="text-sm font-medium">{history.length ? 'No sessions in this range' : 'No recorded sessions yet'}</p><p className="max-w-xs text-xs text-muted-foreground">{history.length ? 'Try changing or clearing your date filters.' : 'Your next completed or skipped focus session will appear here.'}</p></div>}
    {rows.slice(0,limit).map(r=><div key={r.id} className="flex items-center gap-3 rounded-xl border border-border/60 p-3 text-sm">{r.status === 'completed' ? <CheckCircle2 size={18} className="shrink-0 text-primary"/> : <SkipForward size={18} className="shrink-0 text-muted-foreground"/>}<div className="min-w-0 flex-1"><p className="break-words">{r.task || 'Focus session'}</p><p className="text-xs text-muted-foreground">{new Date(r.endedAt).toLocaleString()} · {r.status}</p></div><span className="shrink-0 tabular-nums">{Math.floor(r.seconds/60)}m {r.seconds%60}s</span></div>)}
    {rows.length>limit && <button className="text-sm text-primary" onClick={()=>setLimit(n=>n+10)}>Show more</button>}
  </section>;
}
