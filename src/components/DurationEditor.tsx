import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

const PRESETS = { focus: [15, 25, 40, 50, 90], shortBreak: [1, 2, 5, 10, 15], longBreak: [5, 10, 15, 20, 30] };
const MAX = 180;

const keyFor = { focus: 'focusDuration', shortBreak: 'shortBreakDuration', longBreak: 'longBreakDuration' } as const;

/** Quick duration picker for the current mode: presets plus any custom minutes (1 to 180). */
const DurationEditor = () => {
  const running = useStore(s => s.isRunning);
  const mode = useStore(s => s.mode);
  const settings = useStore(s => s.settings);
  const updateSettings = useStore(s => s.updateSettings);
  const resetTimer = useStore(s => s.resetTimer);
  const key = keyFor[mode];
  const current = settings[key];
  const [text, setText] = useState(String(current));

  useEffect(() => { setText(String(current)); }, [current, mode]);

  // Applies immediately: stops the timer and restarts it at the new length
  const set = (n: number) => {
    if (running) return;
    const value = Math.min(MAX, Math.max(1, Math.round(n)));
    setText(String(value));
    if (value === current) return;
    updateSettings({ [key]: value });
    resetTimer();
  };

  const commit = () => {
    const n = parseInt(text, 10);
    if (Number.isFinite(n)) set(n); else setText(String(current));
  };

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <span className="text-xs text-muted-foreground">{running ? "Pause to change session length" : "Session length"}</span>
      <div className="flex flex-wrap justify-center gap-2">
      {PRESETS[mode].map(p => (
        <button
          key={p}
          disabled={running}
          aria-pressed={current === p}
          onClick={() => set(p)}
          className={`px-3 py-2 rounded-xl text-sm transition-colors disabled:opacity-60 ${
            current === p ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-foreground hover:bg-muted'
          }`}
        >
          {p}m
        </button>
      ))}
      </div>
      <div className="flex items-center gap-2 rounded-xl glass-panel px-3 py-1.5">
        <span className="text-xs text-muted-foreground">Custom</span>
        <input
          disabled={running}
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX}
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={e => e.key === 'Enter' && (e.currentTarget.blur())}
          aria-label="Custom minutes"
          className="w-14 bg-transparent text-xs text-center outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-xs text-muted-foreground">min</span>
      </div>
    </div>
  );
};

export default DurationEditor;
