import { useShallow } from "zustand/react/shallow";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Lock, Check, Eye } from 'lucide-react';
import { SCENES } from '@/lib/scenes';
import { CHIMES, playChime } from '@/lib/chime';
import { useProStore } from '@/store/useProStore';
import { PRO_ACCENTS, useThemePreview } from '@/hooks/useAppearance';
import type { AccentId, FontStyle, PaletteId } from '@/store/useStore';
import { Slider } from '@/components/ui/slider';
import { useStore } from '@/store/useStore';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}


const PALETTES: { id: PaletteId; label: string; colors: string[]; pro?: boolean }[] = [
  { id: 'default', label: 'Original / Midnight', colors: ['#f3ede7', '#bf6949', '#15151f'] },
  { id: 'matcha', label: 'Matcha Garden', colors: ['#e6ecdf', '#64836b', '#f4f6ee'] },
  { id: 'mocha', label: 'Mocha Evening', colors: ['#251c18', '#d6b091', '#382a24'], pro: true },
  { id: 'rose', label: 'Rose Dawn', colors: ['#f5e6e8', '#b87588', '#fff2f3'], pro: true },
  { id: 'lavender', label: 'Lavender Dream', colors: ['#eae4f4', '#9174bd', '#f7f2ff'], pro: true },
];

const FONTS: { id: FontStyle; label: string; family: string }[] = [
  { id: 'modern', label: 'Modern', family: "'Inter Variable', sans-serif" },
  { id: 'grotesk', label: 'Grotesk', family: "'Space Grotesk Variable', sans-serif" },
  { id: 'rounded', label: 'Rounded', family: "'Manrope Variable', sans-serif" },
  { id: 'mono', label: 'Mono', family: "'JetBrains Mono Variable', monospace" },
  { id: 'classic', label: 'Classic', family: "'Fraunces Variable', serif" },
];

const ACCENTS: { id: AccentId; color: string }[] = [
  { id: 'terracotta', color: 'hsl(16 50% 52%)' },
  { id: 'sage', color: 'hsl(150 28% 42%)' },
  { id: 'ocean', color: 'hsl(205 55% 45%)' },
  { id: 'lavender', color: 'hsl(262 40% 55%)' },
  { id: 'rose', color: 'hsl(345 55% 52%)' },
  { id: 'amber', color: 'hsl(32 85% 44%)' },
  { id: 'graphite', color: 'hsl(220 8% 30%)' },
];

const SettingsModal = ({ open, onOpenChange }: Props) => {
  const { settings, updateSettings } = useStore(useShallow(s => ({ settings: s.settings, updateSettings: s.updateSettings })));
  const { isPro, openUpgrade } = useProStore();
  const theme = useStore(s => s.theme);

  const durations = [
    { key: 'focusDuration' as const, label: 'Focus Duration', min: 1, max: 180 },
    { key: 'shortBreakDuration' as const, label: 'Short Break', min: 1, max: 60 },
    { key: 'longBreakDuration' as const, label: 'Long Break', min: 1, max: 120 },
  ];

  const toggles = [
    { key: 'autoStartBreaks' as const, label: 'Auto-start breaks' },
    { key: 'autoStartSessions' as const, label: 'Auto-start focus sessions' },
    { key: 'soundEnabled' as const, label: 'Sounds' },
    { key: 'cursorGlow' as const, label: 'Cursor glow (decorative)' },
    { key: 'notificationsEnabled' as const, label: 'Browser notifications' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-panel rounded-2xl max-w-lg max-h-[88dvh] w-[calc(100%-2rem)] overflow-y-auto settings-polish">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Settings</DialogTitle>
          <DialogDescription className="sr-only">Customize your timer, appearance, sounds and preferences.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <section className="space-y-2">
            <p className="text-sm font-medium">Color themes</p>
            <p className="text-xs text-muted-foreground">Choose your palette. Preview Pro themes for 30 seconds. Original follows light/dark.</p>
            <div className="grid grid-cols-2 gap-2">
              {PALETTES.map(p => {
                const locked = !!p.pro && !isPro;
                const active = !locked && (settings.palette ?? 'default') === p.id;
                return <div key={p.id} className="rounded-xl border bg-background/60 p-2 space-y-2"><button aria-pressed={active} onClick={() => locked ? (onOpenChange(false), openUpgrade()) : (useThemePreview.getState().stop(), updateSettings({ palette: p.id }))} className={`w-full rounded-lg p-2 text-left transition-colors hover:bg-muted/50 ${active ? 'ring-2 ring-primary' : ''}`}>
                  <span className="flex gap-1 mb-2">{p.colors.map(c => <span key={c} className="h-5 flex-1 rounded-md border" style={{ background: c }} />)}</span>
                  <span className="flex items-center gap-1 text-xs">{locked && <Lock size={12} />}{p.label}{active && <Check size={14} className="ml-auto text-primary" />}</span>
                  <span className="text-[10px] text-muted-foreground">{p.pro ? 'Pro' : 'Free'}</span>
                </button>{locked && <button className="flex items-center gap-1 text-xs text-primary hover:underline px-2 pb-1" onClick={() => { if (p.id === 'mocha' || p.id === 'rose' || p.id === 'lavender') { useThemePreview.getState().start(p.id); onOpenChange(false); } }}><Eye size={13} /> Preview 30s</button>}</div>;
              })}
            </div>
          </section>
          <h3 className="border-t pt-4 text-sm font-semibold">Timer preferences</h3>
          <div className="space-y-2"><p className="text-sm">Timer style</p><div className="flex gap-2">{(['open', 'ring'] as const).map(style => <button key={style} aria-pressed={(settings.timerStyle ?? 'ring') === style} onClick={() => updateSettings({ timerStyle: style })} className={`flex-1 rounded-lg border p-2 text-sm ${(settings.timerStyle ?? 'ring') === style ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>{style === 'open' ? 'Open typography' : 'Circular ring'}</button>)}</div></div>
          {durations.map(({ key, label, min, max }) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{label}</span>
                <span className="font-medium">{settings[key]}m</span>
              </div>
              <Slider
                value={[settings[key]]}
                onValueChange={([v]) => updateSettings({ [key]: v })}
                min={min}
                max={max}
                step={1}
              />
            </div>
          ))}

          <div className="border-t border-border pt-4 space-y-3">
            {toggles.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm">{label}</span>
                <Switch
                  checked={settings[key]}
                  onCheckedChange={(v) => updateSettings({ [key]: v })}
                />
              </div>
            ))}
          </div>



          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-sm">Scene</p>
            <div className="grid grid-cols-3 gap-2">
              {SCENES.map(sc => {
                const locked = sc.pro && !isPro;
                const active = (settings.scene ?? 'default') === sc.id;
                return (
                  <button
                    key={sc.id}
                    onClick={() => (locked ? (onOpenChange(false), openUpgrade()) : updateSettings({ scene: sc.id }))}
                    className={`relative h-16 rounded-xl overflow-hidden text-left ring-offset-2 ring-offset-background ${active ? 'ring-2 ring-foreground' : ''}`}
                    style={{ background: theme === 'dark' ? sc.dark : sc.light, backgroundSize: sc.size }}
                  >
                    <span className="absolute inset-x-0 bottom-0 bg-black/35 text-white text-[10px] px-1.5 py-0.5 truncate flex items-center gap-1">
                      {locked && <Lock size={9} />}{sc.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => updateSettings({ scene: 'default', fontStyle: 'modern', accent: 'terracotta', palette: 'default' })}
              className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              Reset scene, font and color to default
            </button>

            <p className="text-sm pt-1">Alarm sound</p>
            <div className="flex flex-wrap gap-1.5">
              {CHIMES.map(c => (
                <button
                  key={c.id}
                  onClick={() => { updateSettings({ chime: c.id }); playChime(c.id); }}
                  className={`px-3 py-1.5 rounded-lg text-xs ${(settings.chime ?? 'bell') === c.id ? 'bg-primary text-primary-foreground' : 'bg-muted/60 hover:bg-muted'}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-sm">Font style</p>
            <div className="grid grid-cols-5 gap-1.5">
              {FONTS.map(f => (
                <button
                  key={f.id}
                  onClick={() => updateSettings({ fontStyle: f.id })}
                  className={`rounded-xl px-1 py-2 text-center transition-colors ${
                    (settings.fontStyle ?? 'modern') === f.id ? 'bg-primary text-primary-foreground' : 'bg-muted/60 hover:bg-muted'
                  }`}
                >
                  <span className="block text-base leading-none" style={{ fontFamily: f.family }}>25:00</span>
                  <span className="block text-[10px] mt-1 opacity-80">{f.label}</span>
                </button>
              ))}
            </div>

            <p className="text-sm pt-1">Accent color</p>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map(a => {
                const locked = PRO_ACCENTS.includes(a.id) && !isPro;
                const active = (settings.accent ?? 'terracotta') === a.id;
                return (
                  <button
                    key={a.id}
                    title={locked ? `${a.id} (Pro)` : a.id}
                    onClick={() => (locked ? (onOpenChange(false), openUpgrade()) : updateSettings({ accent: a.id }))}
                    className={`relative h-8 w-8 rounded-full ring-offset-2 ring-offset-background transition ${active ? 'ring-2 ring-foreground' : ''}`}
                    style={{ background: a.color }}
                  >
                    {locked && <Lock size={12} className="absolute inset-0 m-auto text-white/90" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Background intensity</span>
              <span className="font-medium">{Math.round(settings.backgroundIntensity * 100)}%</span>
            </div>
            <Slider
              value={[settings.backgroundIntensity * 100]}
              onValueChange={([v]) => updateSettings({ backgroundIntensity: v / 100 })}
              min={0}
              max={100}
              step={5}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsModal;