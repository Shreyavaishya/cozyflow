import { describe, expect, it } from 'vitest';
import { gardenProgress } from '@/lib/garden';
import type { FocusSession } from '@/store/useStore';
const session = (id: string, minutes: number, status: FocusSession['status'] = 'completed'): FocusSession => ({ id, seconds: minutes * 60, status, endedAt: 1, task: null });
describe('garden growth', () => {
  it('starts with a seed and advances at exact milestones', () => {
    expect(gardenProgress([]).stage).toBe('Seed');
    expect(gardenProgress([session('a', 25)]).stage).toBe('Sprout');
    expect(gardenProgress([session('a', 60)]).stage).toBe('Sapling');
  });
  it('collects mature plants and carries excess growth', () => {
    expect(gardenProgress([session('a', 265)])).toMatchObject({ mature: 2, progress: 1500, stage: 'Sprout' });
  });
  it('ignores skipped sessions and duplicate IDs', () => {
    const a = session('a', 60);
    expect(gardenProgress([a, a, session('b', 120, 'skipped')])).toMatchObject({ mature: 0, progress: 3600 });
  });
});
