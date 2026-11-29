import { beforeEach, afterEach, expect, it } from 'vitest';
import { useStore, switchProfile } from '@/store/useStore';
import { mergeRemote, pickSyncable } from '@/lib/sync';
const reset = () => { switchProfile(null); localStorage.clear(); useStore.setState(useStore.getInitialState(), true); };
beforeEach(reset); afterEach(reset);
it('records a recovered completion once', () => {
  useStore.setState({ recoveryPending: true, sessionDuration: 1500 });
  expect(useStore.getState().finishTimer(true)).toBe(true);
  expect(useStore.getState().finishTimer(true)).toBe(false);
  expect(useStore.getState().focusHistory).toHaveLength(1);
  expect(useStore.getState().focusHistory[0].seconds).toBe(1500);
});
it('merges history without duplicates', () => {
  useStore.setState({ recoveryPending: true, sessionDuration: 1500 }); useStore.getState().finishTimer(true);
  const data = pickSyncable(useStore.getState());
  expect(mergeRemote(data,data).focusHistory).toEqual(data.focusHistory);
});
it('isolates history between profiles', () => {
  useStore.setState({ recoveryPending: true, sessionDuration: 1500 }); useStore.getState().finishTimer(true);
  switchProfile('history-test'); expect(useStore.getState().focusHistory).toEqual([]);
  switchProfile(null); expect(useStore.getState().focusHistory).toHaveLength(1);
});
