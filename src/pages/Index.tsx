import { useShallow } from "zustand/react/shallow";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Settings, Maximize, Minimize } from 'lucide-react';
import { useStore } from '@/store/useStore';
import Timer from '@/components/Timer';
import BrainDump from '@/components/BrainDump';
import SceneBackground from '@/components/SceneBackground';
import { SCENES, SceneId } from '@/lib/scenes';
import CustomCursor from '@/components/CustomCursor';
import PlantWidget from '@/components/PlantWidget';
import SoundPanel from '@/components/SoundPanel';
import TaskPanel from '@/components/TaskPanel';
import StatsPanel from '@/components/StatsPanel';
import SettingsModal from '@/components/SettingsModal';
import AccountButton from '@/components/AccountButton';
import InsightsDialog from '@/components/InsightsDialog';
import UpgradeDialog from '@/components/UpgradeDialog';
import { useProStore } from '@/store/useProStore';
import { Crown } from 'lucide-react';
import { useThemePreview } from '@/hooks/useAppearance';
import { useCloudSync } from '@/hooks/useCloudSync';
import SponsorCard from '@/components/SponsorCard';
import CountdownPanel from '@/components/CountdownPanel';
import LeaderboardDialog from '@/components/LeaderboardDialog';
import SceneToggle from '@/components/SceneToggle';
import InstallButton from '@/components/InstallButton';

const Index = () => {
  const { theme, toggleTheme, focusModeActive, setFocusMode } = useStore(useShallow(s => ({ theme: s.theme, toggleTheme: s.toggleTheme, focusModeActive: s.focusModeActive, setFocusMode: s.setFocusMode })));
  const activeTask = useStore(s => s.tasks.find(t => t.id === s.activeTaskId));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const cloud = useCloudSync();
  const preview = useThemePreview(s => s.palette);
  const until = useThemePreview(s => s.until);
  const stopPreview = useThemePreview(s => s.stop);
  const [previewSeconds, setPreviewSeconds] = useState(30);
  useEffect(() => { stopPreview(); }, [cloud.session?.user.id, cloud.authReady, stopPreview]);
  useEffect(() => {
    if (!preview) return;
    const tick = () => { const left = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setPreviewSeconds(left); if (!left) stopPreview(); };
    tick(); const id = setInterval(tick, 250); return () => clearInterval(id);
  }, [preview, until, stopPreview]);
  const { isPro, openUpgrade, load: loadPro } = useProStore();
  // Landing page "Get Pro" button links to /app?upgrade=1
  useEffect(() => {
    if (!cloud.authReady) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get('upgrade')) openUpgrade();
    const scene = q.get('scene');
    if (scene && SCENES.some(sc => sc.id === scene && !sc.pro)) useStore.getState().updateSettings({ scene: scene as SceneId });
  }, [openUpgrade, cloud.authReady]); // store actions are stable, so this still runs once
  useEffect(() => { if (cloud.authReady) loadPro(cloud.session?.user.id ?? null); }, [cloud.session?.user.id, cloud.authReady, loadPro]);

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Escape exits focus mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusModeActive && !document.querySelector('[role="dialog"]')) setFocusMode(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [focusModeActive, setFocusMode]);

  if (!cloud.authReady) return <div className="min-h-screen grid place-items-center" role="status">Loading your focus space...</div>;

  return (
    <div key={cloud.session?.user.id ?? "guest"} className={`relative min-h-screen flex flex-col overflow-hidden ${focusModeActive ? "focus-space" : ""}`}>
      <SceneBackground />
      {preview && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 glass-panel rounded-xl p-3 flex flex-wrap items-center justify-center gap-3 text-xs shadow-lg" role="status">
        <span>Pro theme preview · {previewSeconds}s</span>
        <button className="underline" onClick={stopPreview}>End preview</button>
        <button className="bg-primary text-primary-foreground rounded-lg px-3 py-2" onClick={() => { stopPreview(); openUpgrade(); }}>Unlock Pro</button>
      </div>}
      <CustomCursor />

      <AnimatePresence>
        {!focusModeActive && (
          <motion.header
            className="flex items-center justify-between px-6 py-4 z-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="text-xl font-serif font-semibold text-foreground">
              <a href="/" className="flex items-center gap-2" title="Back to home">🍅 Cozy Flow</a>
            </h1>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={openUpgrade}
                className={`flex items-center gap-1 px-3 py-2 rounded-xl glass-panel text-xs font-medium ${isPro ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Crown size={14} /> {isPro ? 'Pro' : 'Go Pro'}
              </motion.button>
              <InstallButton />
              <SceneToggle />
              <LeaderboardDialog session={cloud.session} />
              <InsightsDialog />
              <AccountButton {...cloud} />
              <motion.button
                onClick={() => setFocusMode(true)}
                className="p-2 rounded-xl glass-panel text-muted-foreground hover:text-foreground"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                <Maximize size={18} />
              </motion.button>
              <motion.button
                onClick={toggleTheme}
                className="p-2 rounded-xl glass-panel text-muted-foreground hover:text-foreground"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </motion.button>
              <motion.button
                onClick={() => setSettingsOpen(true)}
                className="p-2 rounded-xl glass-panel text-muted-foreground hover:text-foreground"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                <Settings size={18} />
              </motion.button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {focusModeActive && <header className="flex items-center justify-between px-5 py-3 z-10">
        <span className="font-serif text-sm text-muted-foreground">Cozy Flow / Focus space</span>
        <button onClick={() => setFocusMode(false)} className="glass-panel rounded-xl px-3 py-2 flex items-center gap-2 text-sm"><Minimize size={16} /> Exit focus</button>
      </header>}
      <main className="focus-main flex-1 flex items-center justify-center z-10 px-4 py-4">
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 max-w-5xl w-full">
          {/* Side panels — left */}
          <AnimatePresence>
            {!focusModeActive && (
              <motion.div
                className="hidden lg:flex flex-col gap-4 w-72"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.4 }}
              >
                <StatsPanel />
                <SoundPanel />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Center — Timer + Plant */}
          <div className="focus-center flex flex-col items-center gap-6 flex-1 min-w-0 w-full">
            {focusModeActive && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-1">
              <h2 className="text-2xl font-serif">One thing at a time.</h2>
              <p className="text-sm text-muted-foreground">{activeTask ? `Working on: ${activeTask.text}` : "Make a little progress today."}</p>
            </motion.div>}
            <Timer />
            <BrainDump />
            {!focusModeActive && <><PlantWidget /><SponsorCard /></>}


          </div>

          {/* Side panels — right */}
          <AnimatePresence>
            {!focusModeActive && (
              <motion.div
                className="hidden lg:flex flex-col gap-4 w-72"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.4 }}
              >
                <><TaskPanel /><CountdownPanel /></>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile panels */}
          <AnimatePresence>
            {!focusModeActive && (
              <motion.div
                className="lg:hidden flex flex-col gap-4 w-full max-w-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                <StatsPanel />
                <><TaskPanel /><CountdownPanel /></>
                <SoundPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <UpgradeDialog session={cloud.session} />

      {!focusModeActive && (
        <footer className="z-10 py-3 text-center text-xs text-muted-foreground">
          <a href="/sponsor" className="hover:text-foreground">Sponsor Cozy Flow</a>
        </footer>
      )}
    </div>
  );
};

export default Index;