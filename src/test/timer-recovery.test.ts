import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStore } from '@/store/useStore';

const initial = useStore.getInitialState();
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-29T10:00:00')); useStore.setState(initial); });
afterEach(() => { useStore.setState(initial); vi.useRealTimers(); });

describe('local timer recovery', () => {
  it('recovers a running timer using elapsed wall time', async () => {
    useStore.getState().startTimer();
    vi.advanceTimersByTime(120000);
    await useStore.persist.rehydrate();
    expect(useStore.getState().timeLeft).toBe(1380);
    expect(useStore.getState().isRunning).toBe(true);
  });
  it('keeps a paused timer paused', async () => {
    useStore.getState().startTimer();
    vi.advanceTimersByTime(60000);
    useStore.getState().pauseTimer();
    vi.advanceTimersByTime(120000);
    await useStore.persist.rehydrate();
    expect(useStore.getState().timeLeft).toBe(1440);
    expect(useStore.getState().isRunning).toBe(false);
  });
  it('asks for confirmation after expiry and counts only once', async () => {
    useStore.getState().startTimer();
    vi.advanceTimersByTime(1500000);
    await useStore.persist.rehydrate();
    expect(useStore.getState().recoveryPending).toBe(true);
    expect(useStore.getState().stats.totalSessions).toBe(0);
    expect(useStore.getState().finishTimer(true)).toBe(true);
    expect(useStore.getState().finishTimer(true)).toBe(false);
    await useStore.persist.rehydrate();
    expect(useStore.getState().stats.totalSessions).toBe(1);
    expect(useStore.getState().recoveryPending).toBe(false);
  });
  it('discards an expired session without credit', async () => {
    useStore.getState().startTimer();
    vi.advanceTimersByTime(1500000);
    await useStore.persist.rehydrate();
    useStore.getState().finishTimer(false);
    expect(useStore.getState().stats.totalSessions).toBe(0);
    expect(useStore.getState().recoveryPending).toBe(false);
  });
});
