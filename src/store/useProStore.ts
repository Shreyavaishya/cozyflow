import { create } from 'zustand';

let generation = 0;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;
const clearExpiry = () => { clearTimeout(expiryTimer); expiryTimer = undefined; };


interface ProState {
  invalidate: () => void;
  isPro: boolean;
  loaded: boolean; // true once Pro status is known (signed out counts as known)
  proUntil: string | null;
  lifetime: boolean;
  upgradeOpen: boolean;
  openUpgrade: () => void;
  closeUpgrade: () => void;
  setUpgradeOpen: (o: boolean) => void;
  load: (userId: string | null) => Promise<void>;
}

export const useProStore = create<ProState>((set) => ({
  isPro: false,
  loaded: false,
  proUntil: null,
  lifetime: false,
  upgradeOpen: false,
  openUpgrade: () => set({ upgradeOpen: true }),
  closeUpgrade: () => set({ upgradeOpen: false }),
  setUpgradeOpen: (o) => set({ upgradeOpen: o }),
  invalidate: () => { generation++; clearExpiry(); set({ upgradeOpen: false, isPro: false, loaded: false, proUntil: null, lifetime: false }); },
  load: async (userId) => {
    const request = ++generation;
    clearExpiry();
    set({ isPro: false, loaded: false, proUntil: null, lifetime: false });
    if (!userId) return set({ isPro: false, proUntil: null, lifetime: false, loaded: true });
    try {
      // Imported on demand so public pages need not download Supabase.
      const { supabase } = await import('@/lib/supabase');
      if (request !== generation) return;
      if (!supabase) return set({ loaded: true });
      const { data, error } = await supabase.from('subscriptions').select('pro_until, lifetime').eq('user_id', userId).maybeSingle();
      if (request !== generation) return;
      if (error) throw error;
      const lifetime = data?.lifetime === true;
      const expiry = Date.parse(data?.pro_until ?? '');
      const active = lifetime || expiry > Date.now();
      set({ isPro: active, proUntil: data?.pro_until ?? null, lifetime, loaded: true });
      if (active && !lifetime) {
        const check = () => {
          if (request !== generation) return;
          const remaining = expiry - Date.now();
          if (remaining <= 0) set({ isPro: false });
          else expiryTimer = setTimeout(check, Math.min(remaining, 2147483647));
        };
        check();
      }
    } catch {
      if (request === generation) set({ isPro: false, proUntil: null, lifetime: false, loaded: true });
    }
  },
}));
