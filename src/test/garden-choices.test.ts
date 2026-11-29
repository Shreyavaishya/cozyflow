import { describe, it, expect } from 'vitest';
import { plantFor, mergeGardenChoices } from '@/lib/garden';
describe('garden choices', () => {
  it('defaults legacy plants to monstera', () => expect(plantFor({}, 3)).toBe('monstera'));
  it('preserves choices for distinct slots', () => {
    const merged = mergeGardenChoices({0:{plant:'fern',chosenAt:1}}, {1:{plant:'orchid',chosenAt:2}});
    expect(plantFor(merged,0)).toBe('fern');
    expect(plantFor(merged,1)).toBe('orchid');
  });
  it('resolves conflicting choices consistently', () => {
    const a = {0:{plant:'fern' as const,chosenAt:1}};
    const b = {0:{plant:'orchid' as const,chosenAt:2}};
    expect(mergeGardenChoices(a,b)).toEqual(mergeGardenChoices(b,a));
    expect(plantFor(mergeGardenChoices(a,b),0)).toBe('fern');
  });
});
