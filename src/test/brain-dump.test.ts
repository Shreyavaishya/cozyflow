import { beforeEach, afterEach, expect, it } from 'vitest';
import { useStore, switchProfile } from '@/store/useStore';
import { mergeRemote, pickSyncable } from '@/lib/sync';
const reset = () => { switchProfile(null); localStorage.clear(); useStore.setState(useStore.getInitialState(), true); };
beforeEach(reset); afterEach(reset);
it('captures, edits and converts a thought once', () => {
  useStore.getState().addNote(' idea ');
  const id = useStore.getState().notes[0].id;
  useStore.getState().editNote(id, 'new idea');
  useStore.getState().convertNote(id); useStore.getState().convertNote(id);
  expect(useStore.getState().tasks.map(t => t.text)).toEqual(['new idea']);
  expect(useStore.getState().notes).toEqual([]);
});
it('does not resurrect deleted notes during merge', () => {
  useStore.getState().addNote('old'); const remote = pickSyncable(useStore.getState());
  useStore.getState().deleteNote(remote.notes[0].id);
  expect(mergeRemote(pickSyncable(useStore.getState()), remote).notes).toEqual([]);
});
it('isolates notes between profiles', () => {
  useStore.getState().addNote('guest'); switchProfile('a');
  expect(useStore.getState().notes).toEqual([]); useStore.getState().addNote('private');
  switchProfile(null); expect(useStore.getState().notes[0].text).toBe('guest');
  switchProfile('a'); expect(useStore.getState().notes[0].text).toBe('private');
});
