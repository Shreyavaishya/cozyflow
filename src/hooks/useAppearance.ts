import { create } from 'zustand';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { useProStore } from '@/store/useProStore';

type PreviewPalette = 'mocha' | 'rose' | 'lavender';
let expiry: ReturnType<typeof setTimeout> | undefined;
export const useThemePreview = create<{ palette: PreviewPalette | null; until: number; start: (palette: PreviewPalette) => void; stop: () => void }>((set) => ({
  palette: null, until: 0,
  start: palette => { clearTimeout(expiry); set({ palette, until: Date.now() + 30000 }); expiry = setTimeout(() => set({ palette: null, until: 0 }), 30000); },
  stop: () => { clearTimeout(expiry); set({ palette: null, until: 0 }); },
}));
export const PRO_ACCENTS = ['lavender', 'rose', 'amber', 'graphite'];

/** Applies the chosen font style and accent to <html>. Pro accents fall back to the default for free users. */
export const useAppearance = () => {
  const preview = useThemePreview(s => s.palette);
  const { pathname } = useLocation();
  const palette = useStore(s => s.settings.palette) ?? 'default';
  const fontStyle = useStore(s => s.settings.fontStyle) ?? 'modern';
  const accent = useStore(s => s.settings.accent) ?? 'terracotta';
  const isPro = useProStore(s => s.isPro);
  const loaded = useProStore(s => s.loaded);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.palette = pathname === '/app' && preview ? preview : pathname === '/app' && (palette === 'matcha' || (isPro && ['mocha', 'rose', 'lavender'].includes(palette))) ? palette : 'default';
    root.dataset.font = fontStyle;
    root.dataset.accent = PRO_ACCENTS.includes(accent) && loaded && !isPro ? 'terracotta' : accent;
  }, [fontStyle, accent, isPro, loaded, palette, pathname, preview]);
  useEffect(() => { if (pathname !== '/app') useThemePreview.getState().stop(); }, [pathname]);
};
