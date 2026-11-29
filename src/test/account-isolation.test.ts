import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useStore, switchProfile, profileStorageKey } from '@/store/useStore';

beforeEach(() => { switchProfile(null); localStorage.clear(); useStore.setState(useStore.getInitialState(), true); });
afterEach(() => { switchProfile(null); localStorage.clear(); useStore.setState(useStore.getInitialState(), true); });

describe('profile isolation', () => {
  it('keeps guest and two accounts separate, including paused timers', () => {
    useStore.getState().recordSession(10);
    useStore.getState().addTask('Guest task');
    switchProfile('a');
    expect(useStore.getState().stats.totalMinutes).toBe(0);
    expect(useStore.getState().tasks).toEqual([]);
    useStore.getState().recordSession(25);
    useStore.getState().addCountdown('Private', '2027-01-01');
    useStore.setState({ timeLeft: 123, pausedTimeLeft: 123 });
    switchProfile('b');
    expect(useStore.getState().stats.totalMinutes).toBe(0);
    expect(useStore.getState().countdowns).toEqual([]);
    expect(useStore.getState().pausedTimeLeft).toBeNull();
    switchProfile(null);
    expect(useStore.getState().stats.totalMinutes).toBe(10);
    expect(useStore.getState().tasks[0].text).toBe('Guest task');
    switchProfile('a');
    expect(useStore.getState().stats.totalMinutes).toBe(25);
    expect(useStore.getState().countdowns[0].title).toBe('Private');
    expect(useStore.getState().timeLeft).toBe(123);
  });
  it('does not claim legacy data for an arbitrary account', () => {
    localStorage.setItem('cozy-pomodoro-storage', 'legacy backup');
    switchProfile('a');
    expect(localStorage.getItem('cozy-pomodoro-storage')).toBe('legacy backup');
    expect(useStore.persist.getOptions().name).toBe(profileStorageKey('a'));
    expect(useStore.getState().stats.totalSessions).toBe(0);
  });
});
