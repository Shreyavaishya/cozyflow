import { toDateKey, type SessionRecord } from '@/store/useStore';

export function weeklyReflection(history: SessionRecord[], now: Date, offset = 0) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 - offset * 7);
  const byDate = new Map(history.map(row => [row.date, row]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const key = toDateKey(date);
    const row = key <= toDateKey(now) ? byDate.get(key) : undefined;
    return { key, date, minutes: row?.minutes ?? 0, count: row?.count ?? 0 };
  });
  return { days, minutes: days.reduce((n, d) => n + d.minutes, 0), sessions: days.reduce((n, d) => n + d.count, 0), active: days.filter(d => d.count > 0 || d.minutes > 0).length, best: days.reduce((a, b) => b.minutes > a.minutes ? b : a) };
}
