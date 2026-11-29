import type { FocusSession } from '@/store/useStore';

export const PLANT_SECONDS = 120 * 60;
export function gardenProgress(history: readonly FocusSession[]) {
  const seen = new Set<string>();
  let seconds = 0;
  for (const session of history) {
    if (session.status !== 'completed' || !Number.isFinite(session.seconds) || session.seconds <= 0 || seen.has(session.id)) continue;
    seen.add(session.id);
    seconds += session.seconds;
  }
  const mature = Math.floor(seconds / PLANT_SECONDS);
  const progress = seconds % PLANT_SECONDS;
  const stage = progress >= 3600 ? 'Sapling' : progress >= 1500 ? 'Sprout' : 'Seed';
  return { seconds, mature, progress, stage };
}
