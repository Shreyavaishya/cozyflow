import { afterEach, describe, expect, it, vi } from 'vitest';
import { useProStore } from '@/store/useProStore';
const { query } = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: query }) }) }) } }));
afterEach(() => { useProStore.getState().invalidate(); vi.useRealTimers(); query.mockReset(); });
describe('Pro session protection', () => {
  it('expires a timed entitlement while the app stays open', async () => {
    vi.useFakeTimers();
    query.mockResolvedValue({ data: { lifetime: false, pro_until: new Date(Date.now() + 1000).toISOString() } });
    await useProStore.getState().load('a');
    expect(useProStore.getState().isPro).toBe(true);
    vi.advanceTimersByTime(1001);
    expect(useProStore.getState().isPro).toBe(false);
  });
  it('fails closed when a subscription request rejects', async () => {
    query.mockRejectedValue(new Error('offline'));
    await useProStore.getState().load('a');
    expect(useProStore.getState()).toMatchObject({ isPro: false, loaded: true });
  });
  it('ignores a previous account response after invalidation', async () => {
    let resolve!: (value: unknown) => void;
    query.mockImplementation(() => new Promise(r => { resolve = r; }));
    const pending = useProStore.getState().load('a');
    await vi.waitFor(() => expect(query).toHaveBeenCalled());
    useProStore.getState().invalidate();
    resolve({ data: { lifetime: true } });
    await pending;
    expect(useProStore.getState().isPro).toBe(false);
  });
});

