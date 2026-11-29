import { describe, it, expect } from 'vitest';
import { weeklyReflection } from '@/lib/weeklyReflection';

describe('weekly reflection', () => {
  const now = new Date(2026, 10, 29, 12);
  const history = [{ date: '2026-11-23', count: 2, minutes: 50 }, { date: '2026-11-29', count: 1, minutes: 25 }, { date: '2026-11-22', count: 1, minutes: 10 }];
  it('summarizes Monday through Sunday', () => {
    const week = weeklyReflection(history, now);
    expect([week.minutes, week.sessions, week.active, week.best.key]).toEqual([75, 3, 2, '2026-11-23']);
  });
  it('keeps previous weeks separate', () => expect(weeklyReflection(history, now, 1).minutes).toBe(10));
  it('handles empty history', () => expect(weeklyReflection([], now).sessions).toBe(0));
});
