import { useShallow } from "zustand/react/shallow";
import { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useStore, TimerMode, getGoalProgress } from '@/store/useStore';
import ProgressRing from './ProgressRing';
import { playChime } from '@/lib/chime';
import DurationEditor from './DurationEditor';

const modeLabels: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const modeColors: Record<TimerMode, string> = {
  focus: 'text-primary',
  shortBreak: 'text-emerald-500 dark:text-emerald-400',
  longBreak: 'text-blue-500 dark:text-blue-400',
};

const Timer = () => {
  const { mode, setMode, isRunning, timeLeft, setTimeLeft, sessionsCompleted, resetTimer, settings, startTimer, pauseTimer, finishTimer, recoveryPending, sessionDuration, } = useStore(useShallow(s => ({ mode: s.mode, setMode: s.setMode, isRunning: s.isRunning, timeLeft: s.timeLeft, setTimeLeft: s.setTimeLeft, sessionsCompleted: s.sessionsCompleted, resetTimer: s.resetTimer, settings: s.settings, startTimer: s.startTimer, pauseTimer: s.pauseTimer, finishTimer: s.finishTimer, recoveryPending: s.recoveryPending, sessionDuration: s.sessionDuration })));
  const ring = settings.timerStyle !== 'open';
  const reduced = useReducedMotion();
  const [celebration, setCelebration] = useState('');
  useEffect(() => { if (!celebration) return; const id = setTimeout(() => setCelebration(''), 4500); return () => clearTimeout(id); }, [celebration]);
  const totalDuration = sessionDuration ?? settings[mode === 'focus' ? 'focusDuration' : mode === 'shortBreak' ? 'shortBreakDuration' : 'longBreakDuration'] * 60;
  const completeSession = useCallback((counted = true) => {
    const before = useStore.getState();
    if (!finishTimer(counted)) return;
    if (counted && before.mode === 'focus') {
      const after = useStore.getState();
      const goal = before.settings.dailyGoalMinutes;
      const reached = !getGoalProgress(before.stats.dailyHistory, goal).reached && getGoalProgress(after.stats.dailyHistory, goal).reached;
      setCelebration(reached ? 'Daily focus goal reached!' : 'Focus session complete. Great work!');
    }
    if (counted && !before.recoveryPending && before.settings.soundEnabled) playChime(before.settings.chime ?? 'bell');
    if (counted && !before.recoveryPending && before.settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('🍅 Cozy Flow', { body: before.mode === 'focus' ? 'Great work! Time for a break.' : 'Break is over. Ready to focus?' }); } catch { /* notification unavailable */ }
    }
  }, [finishTimer]);
  useEffect(() => {
    if (!isRunning) return;
    const tick = () => {
      const s = useStore.getState();
      if (!s.isRunning || s.startTimestamp === null) return;
      const remaining = Math.max(0, Math.ceil((s.pausedTimeLeft ?? s.timeLeft) - (Date.now() - s.startTimestamp) / 1000));
      if (remaining === 0) completeSession(true);
      else if (remaining !== s.timeLeft) setTimeLeft(remaining);
    };
    const id = setInterval(tick, 200);
    tick();
    return () => clearInterval(id);
  }, [isRunning, completeSession, setTimeLeft]);

  // Show countdown in the browser tab so the app works from a background tab
  useEffect(() => {
    const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const ss = String(timeLeft % 60).padStart(2, '0');
    document.title = isRunning ? `${mm}:${ss} · ${modeLabels[mode]} | Cozy Flow` : 'Cozy Flow';
    return () => { document.title = 'Cozy Flow'; };
  }, [timeLeft, isRunning, mode]);

  const handleStart = () => {
    if (settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    startTimer();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = Math.max(0, Math.min(1, 1 - timeLeft / totalDuration));

  return (
    <motion.div
      className="timer-stack flex flex-col items-center gap-5 w-full"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >

      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none" role="status" aria-live="polite">
        <AnimatePresence>{celebration && <motion.div initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-panel rounded-xl px-4 py-3 text-sm text-primary shadow-lg">🌱 {celebration}</motion.div>}</AnimatePresence>
      </div>
      {/* Mode selector */}
      <div className="flex gap-2 glass-panel rounded-2xl p-1.5">
        {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
          <motion.button
            key={m}
            disabled={recoveryPending}
            onClick={() => setMode(m)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              mode === m ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'
            }`}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {modeLabels[m]}
          </motion.button>
        ))}
      </div>

      {/* Timer display */}
      <div className={`${ring ? 'timer-face' : 'timer-open-face'} relative flex items-center justify-center`}>
        {ring && <><div className={`absolute inset-0 rounded-full timer-glow ${isRunning ? "timer-breathe" : ""}`} /><ProgressRing progress={progress} /></>}
        <div className="flex flex-col items-center z-10">
          <AnimatePresence mode="wait">
            <motion.span
              key={mode}
              className={`text-6xl timer-digits ${ring ? 'font-serif' : 'timer-open-digits'} ${modeColors[mode]}`}
              initial={{ opacity: 0.6, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
            >
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </motion.span>
          </AnimatePresence>
          <span className="text-sm text-muted-foreground mt-1">{modeLabels[mode]}</span>
          {!ring && <div role="progressbar" aria-label="Session progress" aria-valuenow={Math.round(progress * 100)} className="mt-5 h-1 w-full max-w-56 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-primary" style={{ width: `${progress * 100}%` }} /></div>}
        </div>
      </div>

      {/* Session indicator */}
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.div
            key={i}
            className={`w-2.5 h-2.5 rounded-full ${
              i < sessionsCompleted % 4 ? 'bg-primary' : 'bg-muted'
            }`}
            animate={{ scale: i < sessionsCompleted % 4 ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.3 }}
          />
        ))}
      </div>

      {recoveryPending ? <div role="alert" className="glass-panel rounded-xl p-3 text-center max-w-sm space-y-2">
        <p className="text-sm">Your {modeLabels[mode].toLowerCase()} timer ended while you were away. Did you finish?</p>
        <div className="flex justify-center gap-2">
          <button className="bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm" onClick={() => completeSession(true)}>Yes, completed</button>
          <button className="glass-panel rounded-lg px-3 py-2 text-sm" onClick={() => completeSession(false)}>Discard</button>
        </div>
      </div> : <DurationEditor />}

      {/* Controls */}
      {!recoveryPending && <div className="flex gap-3 items-center">
        <motion.button
          aria-label="Reset timer"
          onClick={resetTimer}
          className="p-3 rounded-xl glass-panel text-muted-foreground hover:text-foreground transition-colors"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
        >
          <RotateCcw size={20} />
        </motion.button>

        <motion.button
          aria-label={isRunning ? "Pause timer" : "Start timer"}
          onClick={isRunning ? pauseTimer : handleStart}
          className="p-5 rounded-2xl bg-primary text-primary-foreground shadow-lg"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
        >
          <AnimatePresence mode="wait" initial={false}><motion.span className="block" key={String(isRunning)} initial={reduced ? false : { opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .12 }}>{isRunning ? <Pause size={28} /> : <Play size={28} className="ml-0.5" />}</motion.span></AnimatePresence>
        </motion.button>

        <motion.button
          aria-label="Skip session"
          onClick={() => completeSession(false)}
          className="p-3 rounded-xl glass-panel text-muted-foreground hover:text-foreground transition-colors"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
        >
          <SkipForward size={20} />
        </motion.button>
      </div>}
    </motion.div>
  );
};

export default Timer;
