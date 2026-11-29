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

export const PLANTS = [
  { id: 'monstera', name: 'Monstera', pro: false },
  { id: 'succulent', name: 'Succulent', pro: false },
  { id: 'fern', name: 'Fern', pro: false },
  { id: 'lavender', name: 'Lavender', pro: true },
  { id: 'sakura', name: 'Sakura', pro: true },
  { id: 'orchid', name: 'Orchid', pro: true },
] as const;
export type PlantId = typeof PLANTS[number]['id'];
export type GardenChoices = Record<string, { plant: PlantId; chosenAt: number }>;
export const plantFor = (choices: GardenChoices, slot: number): PlantId =>
  PLANTS.find(p => p.id === choices[slot]?.plant)?.id ?? 'monstera';

export function mergeGardenChoices(a: GardenChoices = {}, b: GardenChoices = {}): GardenChoices {
  const result = { ...a };
  for (const [slot, choice] of Object.entries(b)) {
    const old = result[slot];
    if (!old || choice.chosenAt < old.chosenAt ||
      (choice.chosenAt === old.chosenAt && choice.plant < old.plant)) result[slot] = choice;
  }
  return result;
}
