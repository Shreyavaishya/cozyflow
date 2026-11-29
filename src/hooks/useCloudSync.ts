import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useStore, switchProfile, profileStorageKey } from '@/store/useStore';
import { useProStore } from '@/store/useProStore';
import { mergeRemote, pickSyncable } from '@/lib/sync';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export const useCloudSync = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<SyncStatus>('local');
  const [errorMsg, setErrorMsg] = useState('');
  const [authReady, setAuthReady] = useState(!supabase);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!supabase) { switchProfile(null); return; }
    let active = true;
    let observed = false;
    const apply = (s: Session | null) => {
      if (!active) return;
      const id = s?.user.id ?? null;
      if (useStore.persist.getOptions().name !== profileStorageKey(id)) {
        useProStore.getState().invalidate();
        switchProfile(id);
      }
      setSession(s);
      setAuthReady(true);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      observed = true;
      apply(s);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!observed) apply(error ? null : data.session);
    }).catch(() => { if (!observed) apply(null); });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    setErrorMsg('');
    if (!supabase || !authReady || !userId) { setStatus('local'); return; }
    let cancelled = false;
    let ready = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let saving = false;
    let dirty = false;
    const current = () => !cancelled && useStore.persist.getOptions().name === profileStorageKey(userId);
    const push = async () => {
      if (!current() || !ready) return;
      if (saving) { dirty = true; return; }
      saving = true;
      dirty = false;
      setStatus('syncing');
      try {
        const { error } = await supabase!.from('user_data').upsert({
          user_id: userId, data: pickSyncable(useStore.getState()), updated_at: new Date().toISOString(),
        });
        if (current()) { setStatus(error ? 'error' : 'synced'); setErrorMsg(error?.message ?? ''); }
      } catch (error) {
        if (current()) { setStatus('error'); setErrorMsg(String(error)); }
      } finally {
        saving = false;
        if (dirty && current()) void push();
      }
    };
    const unsub = useStore.subscribe((state, previous) => {
      if (!current() || !ready || JSON.stringify(pickSyncable(state)) === JSON.stringify(pickSyncable(previous))) return;
      clearTimeout(timer);
      timer = setTimeout(() => void push(), 1500);
    });
    void (async () => {
      setStatus('syncing');
      try {
        const { data, error } = await supabase!.from('user_data').select('data').eq('user_id', userId).maybeSingle();
        if (!current()) return;
        if (error) { setErrorMsg(error.message); setStatus('error'); return; }
        const before = useStore.getState();
        const merged = mergeRemote(pickSyncable(before), data?.data ?? null);
        useStore.setState(merged);
        if (!before.isRunning && !before.recoveryPending && before.pausedTimeLeft === null) before.resetTimer();
        ready = true;
        await push();
      } catch (error) {
        if (current()) { setStatus('error'); setErrorMsg(String(error)); }
      }
    })();
    return () => { cancelled = true; ready = false; unsub(); clearTimeout(timer); };
  }, [userId, authReady]);

  return { session, status, errorMsg, authReady };
};
