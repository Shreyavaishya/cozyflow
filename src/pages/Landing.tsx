import { useShallow } from "zustand/react/shallow";
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Timer, Headphones, ListTodo, Flame, Trophy, Hourglass, Palette, Share2, Check, Menu, X, Moon, Sun, ArrowRight, Sprout, History, NotebookPen, CalendarDays,
} from 'lucide-react';
import { PlantArt } from '@/components/PlantArt';
import SceneBackground from '@/components/SceneBackground';
import { useStore } from '@/store/useStore';
import { PLANS, PRO_FEATURES } from '@/lib/plans';
import { SCENES } from '@/lib/scenes';
import { SITE_URL } from '@/lib/site';
import SocialProof from '@/components/SocialProof';
import { loadApp } from '@/lib/routes';
import InstallButton from '@/components/InstallButton';
import './landing.css';

const NAV = [
  { label: 'Features', href: '#features' },
  { label: 'Personalize', href: '#personalize' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

const FEATURES = [
  { icon: Timer, title: 'Focus timer', text: 'Pomodoro with any length from 1 to 180 minutes. Short breaks, long breaks, and auto-start when you want it.' },
  { icon: Headphones, title: 'Ambient mixer', text: 'Layer rain, forest, fire, brown and white noise, each with its own volume.' },
  { icon: ListTodo, title: 'Tasks that count', text: 'Pick a task, run a session, and see how many pomodoros each one took.' },
  { icon: Flame, title: 'Streaks and heatmaps', text: 'Daily streaks, weekly charts and a 16-week heatmap show how consistent you really are.' },
  { icon: Trophy, title: 'Leaderboard', text: 'Opt in with a display name and climb the weekly ranking. Nothing is public unless you join.' },
  { icon: Hourglass, title: 'Countdowns', text: 'Keep your exam or deadline in sight with a simple days-left counter.' },
  { icon: Palette, title: 'Make it yours', text: 'Choose a color theme, font, accent and ambient scene to make your space feel like home.' },
  { icon: Timer, title: 'Pick up where you left off', text: 'Recover your timer after a refresh on the same browser, even without an account.' },
  { icon: Sprout, title: 'A little room to grow', text: 'Watch your plant grow as you complete focus sessions and celebrate your daily goal.' },
  { icon: Headphones, title: 'Distraction-free focus', text: 'Switch to focus mode for a quieter, simpler timer view.' },
  { icon: NotebookPen, title: 'Brain Dump', text: 'Capture distracting thoughts without leaving your focus space.' },
  { icon: History, title: 'Session History', text: 'Review completed and skipped sessions, with advanced filters and CSV export in Pro.' },
  { icon: CalendarDays, title: 'Weekly Reflection', text: 'Review your week at your own pace. Pro adds past weeks and deeper focus insights.' },
  { icon: Share2, title: 'Share your streak', text: 'Turn your week into a clean card and post it in one tap.' },
];

const FREE_FEATURES = [
  'Timer with custom lengths (1 to 180 min)',
  'Rain, forest and fire sounds',
  'Tasks, daily goal, streaks and weekly chart',
  'Leaderboard and share cards',
  'Cloud sync across devices',
  '1 countdown, 3 accent colors',
  'Matcha Garden, light and dark themes',
  '30-second premium theme previews',
  'Timer recovery and focus mode',
  'Brain Dump and two timer styles',
  'Session history and current-week reflection',
  'Three collectible plants, three pots and two garden environments',
  'Plant names and favorite plant selection',
];

const FAQ = [
  { q: 'Is Cozy Flow free?', a: 'Yes. The timer, tasks, streaks, sounds, leaderboard and sync are free. Pro adds the heatmap, advanced history and reflection insights, premium plants and decorations, extra sounds and accent colors, unlimited countdowns, and removes sponsor cards.' },
  { q: 'Can I try premium color themes?', a: 'Yes. Preview Mocha Evening, Rose Dawn or Lavender Dream for 30 seconds in the app settings. Matcha Garden is free, and Pro unlocks permanent premium theme selection.' },
  { q: 'What happens if I refresh during a session?', a: 'Timer recovery lets you resume on the same browser or review an expired session. Guest and signed-in progress are kept separate.' },
  { q: 'Do I need an account?', a: 'No. Everything works without signing in and stays in your browser. Sign in with an email link to sync your stats across devices and join the leaderboard.' },
  { q: 'How does Pro billing work?', a: 'Pro is a one-time payment per period (monthly, yearly or lifetime) through Razorpay, with UPI and cards. There is no auto-renewal, so you are never charged unexpectedly.' },
  { q: 'What do sponsor cards look like?', a: 'A small card appears only during breaks, never while you focus. Pro users do not see them.' },
  { q: 'Who can see my data on the leaderboard?', a: 'Only people who join. If you do, others see your display name and focus minutes. Never your email. You can leave any time.' },
  { q: 'Can I change the timer lengths?', a: 'Yes. Tap a preset or type any number of minutes under the timer, for focus, short break or long break.' },
];

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5 },
};

/* ---------- Navbar ---------- */
const Navbar = () => {
  const { theme, toggleTheme } = useStore(useShallow(s => ({ theme: s.theme, toggleTheme: s.toggleTheme })));
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
      <nav className="landing-nav mx-auto max-w-5xl rounded-2xl px-4 py-2.5">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-serif text-lg font-semibold">
            <span>🍅</span> Cozy Flow
          </Link>

          <div className="hidden lg:flex items-center gap-5 text-sm font-medium text-foreground/85">
            {NAV.map(n => <a key={n.href} href={n.href} className="hover:text-foreground transition-colors">{n.label}</a>)}
          </div>

          <div className="flex items-center gap-2">
            <InstallButton />
            <button onClick={toggleTheme} aria-label="Toggle theme" className="p-2 rounded-xl text-muted-foreground hover:text-foreground">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <Link to="/app" className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-sm px-4 py-2 hover:opacity-90">
              Open app <ArrowRight size={14} />
            </Link>
            <button onClick={() => setOpen(o => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} className="lg:hidden p-2 rounded-xl text-muted-foreground">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden mt-3 pt-3 border-t border-border flex flex-col gap-1 text-sm">
            {NAV.map(n => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-2 py-2 rounded-lg text-muted-foreground hover:text-foreground">{n.label}</a>
            ))}
            <Link to="/app" className="mt-1 inline-flex justify-center items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5">
              Open app <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};

/* ---------- Hero preview (live fake timer) ---------- */
const HeroPreview = () => {
  const reduceMotion = useReducedMotion();
  const [left, setLeft] = useState(25 * 60 - 7);
  useEffect(() => {
    const id = setInterval(() => setLeft(l => (l <= 1 ? 25 * 60 : l - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const R = 92, C = 2 * Math.PI * R;
  const progress = left / (25 * 60);
  const heat = [0, 1, 3, 2, 0, 4, 2, 1, 3, 4, 2, 0, 3, 4, 4, 1, 2, 3, 0, 2, 4, 3, 1, 2, 3, 4, 2, 3];

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="glass-panel rounded-3xl p-6 shadow-xl">
        <div className="flex justify-center gap-1 rounded-xl bg-muted/60 p-1 w-fit mx-auto text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground">Focus</span>
          <span className="px-3 py-1.5 text-muted-foreground">Short Break</span>
          <span className="px-3 py-1.5 text-muted-foreground">Long Break</span>
        </div>
        <div className="relative mx-auto my-6 h-44 w-44 sm:h-56 sm:w-56">
          <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90">
            <circle cx="100" cy="100" r={R} fill="none" strokeWidth="6" className="stroke-primary/15" />
            <circle cx="100" cy="100" r={R} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-primary"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif text-5xl timer-digits text-primary">{mm}:{ss}</span>
            <span className="text-xs text-muted-foreground mt-1">Focus</span>
          </div>
        </div>
        <div className="flex justify-center gap-1.5 flex-wrap">
          {[1, 5, 15, 25, 40, 50].map(m => (
            <span key={m} className={`px-2.5 py-1 rounded-lg text-xs ${m === 25 ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground'}`}>{m}m</span>
          ))}
        </div>
      </div>

      <motion.div
        className="glass-panel rounded-2xl px-4 py-3 absolute -left-4 sm:-left-14 top-10 shadow-lg hidden xl:block"
        animate={reduceMotion ? { y: 0 } : { y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <p className="text-xs text-muted-foreground">Sample streak</p>
        <p className="font-serif text-2xl timer-digits">🔥 12 days</p>
      </motion.div>

      <motion.div
        className="glass-panel rounded-2xl p-3 absolute -right-4 sm:-right-14 bottom-24 shadow-lg hidden xl:block"
        animate={reduceMotion ? { y: 0 } : { y: [0, 8, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="grid grid-cols-7 gap-1">
          {heat.map((n, i) => (
            <span key={i} className={`h-3.5 w-3.5 rounded-[4px] ${n === 0 ? 'bg-primary/10' : n === 1 ? 'bg-primary/30' : n === 2 ? 'bg-primary/50' : n === 3 ? 'bg-primary/75' : 'bg-primary'}`} />
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-2">Sample heatmap</p>
      </motion.div>

      <motion.div
        className="glass-panel rounded-2xl px-3 py-2 absolute -right-2 sm:-right-10 -top-4 shadow-md hidden xl:flex items-center gap-2 text-xs"
        animate={reduceMotion ? { y: 0 } : { y: [0, -6, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <PlantArt plant="monstera" stage="Sapling" className="h-10 w-10 shrink-0" />
        <div>
          <p className="text-muted-foreground">Focus garden</p>
          <p className="font-medium">Sample sapling</p>
        </div>
      </motion.div>
    </div>
  );
};


/* ---------- Embed link box ---------- */
const EmbedLink = () => {
  const [copied, setCopied] = useState(false);
  const link = `${SITE_URL}/embed?scene=sakura&theme=dark`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };
  return (
    <div className="mt-3 flex min-w-0 items-center gap-2 rounded-xl bg-muted/60 pl-3 pr-1.5 py-1.5">
      <code className="min-w-0 flex-1 truncate text-left text-xs sm:text-sm text-muted-foreground">{link}</code>
      <button onClick={copy} className="shrink-0 rounded-lg bg-primary text-primary-foreground text-sm px-4 py-2">
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

const COLOR_THEMES = [
  { name: 'Matcha Garden', bg: '105 24% 90%', card: '90 28% 96%', ink: '120 20% 18%', accent: '135 25% 34%', pro: false },
  { name: 'Mocha Evening', bg: '22 22% 12%', card: '22 22% 19%', ink: '30 35% 90%', accent: '28 45% 72%', pro: true },
  { name: 'Rose Dawn', bg: '350 38% 93%', card: '350 60% 97%', ink: '345 25% 20%', accent: '345 38% 42%', pro: true },
  { name: 'Lavender Dream', bg: '265 35% 93%', card: '265 50% 97%', ink: '265 25% 20%', accent: '265 38% 43%', pro: true },
];

const ColorShowcase = () => {
  const [selected, setSelected] = useState(0);
  const t = COLOR_THEMES[selected];
  const color = (v: string) => `hsl(${v})`;
  return (
    <section id="color-themes" className="scroll-mt-24 max-w-6xl mx-auto px-6 pt-10 pb-16">
      <motion.div {...fade} className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs uppercase tracking-widest text-primary">Color themes</p>
        <h2 className="mt-3 font-serif text-3xl md:text-4xl font-semibold">Find your palette</h2>
        <p className="mt-3 text-muted-foreground">Explore four palettes below. Try premium themes for 30 seconds in the app settings.</p>
      </motion.div>
      <div className="grid lg:grid-cols-2 gap-5 items-stretch">
        <div className="rounded-3xl p-5 sm:p-8 border border-border transition-colors duration-300 motion-reduce:transition-none" style={{background: color(t.bg), color: color(t.ink)}}>
          <div className="flex justify-between items-center text-sm mb-5"><span>Cozy Flow · Demo</span><span>{t.name}</span></div>
          <div className="rounded-2xl p-5 text-center" style={{background: color(t.card)}}>
            <p className="text-sm">One thing at a time.</p>
            <div className="mx-auto my-5 w-36 h-36 rounded-full border-4 flex flex-col items-center justify-center" style={{borderColor: color(t.accent)}}>
              <span className="font-serif text-4xl timer-digits" style={{color: color(t.accent)}}>25:00</span><span className="text-xs">Focus</span>
            </div>
            <span className="inline-block rounded-xl px-5 py-2 text-sm" style={{background: color(t.accent), color: t.name === 'Mocha Evening' ? color(t.bg) : '#fff'}}>Focus session</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl p-3" style={{background: color(t.card)}}>Today · 3 sessions</div><div className="rounded-xl p-3" style={{background: color(t.card)}}>🌱 Growing together</div></div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 flex-1">
            {COLOR_THEMES.map((theme, i) => <button key={theme.name} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)} className={`glass-panel rounded-2xl p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${selected === i ? 'ring-2 ring-primary' : 'hover:bg-muted/50'}`}>
              <div className="flex gap-1 mb-3">{[theme.bg, theme.card, theme.accent].map(v => <span key={v} className="h-8 flex-1 rounded-md border border-black/10" style={{background: color(v)}} />)}</div>
              <span className="font-serif font-semibold block">{theme.name}</span><span className="text-xs text-muted-foreground">{theme.pro ? 'Pro · free preview' : 'Free forever'}</span>
              <span className="block text-xs text-primary mt-2 min-h-[1rem]">{selected === i ? 'Selected preview' : ''}</span>
            </button>)}
          </div>
          <Link to="/app" className="rounded-xl bg-primary text-primary-foreground px-5 py-3 text-center font-medium hover:opacity-90">Explore themes in app settings</Link>
        </div>
      </div>
    </section>
  );
};

/* ---------- Page ---------- */
const Landing = () => {
  const { theme } = useStore(useShallow(s => ({ theme: s.theme })));
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    return () => { document.documentElement.style.scrollBehavior = prev; };
  }, []);

  // Magic-link and Google sign-in return to "/": once the session is set, continue into the app.
  // The Supabase library is only downloaded when someone is actually returning from signing in.
  useEffect(() => {
    const returning = window.location.hash.includes('access_token') || window.location.search.includes('code=');
    if (!returning) return;
    let cancelled = false;
    let unsubscribe = () => {};
    import('@/lib/supabase').then(({ supabase }) => {
      if (cancelled || !supabase) return;
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) navigate('/app', { replace: true });
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => { cancelled = true; unsubscribe(); };
  }, [navigate]);

  // Start downloading the app the moment someone points at, focuses or touches an "open app" link.
  const warmApp = (e: React.SyntheticEvent) => {
    if ((e.target as HTMLElement).closest?.('a[href^="/app"]')) void loadApp();
  };

  return (
    <div className="relative min-h-screen text-foreground" onPointerOver={warmApp} onFocus={warmApp} onTouchStart={warmApp}>
      <SceneBackground />
      <Navbar />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-28 sm:pt-36 pb-16 sm:pb-24 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center lg:text-left">
          <span className="inline-block glass-panel rounded-full px-3 py-1 text-xs text-muted-foreground mb-5">
            Your little corner of calm · Free to start
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
            Focus that feels <span className="text-primary">cozy</span>.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
            Make room for meaningful work with a flexible focus timer, calming sounds, beautiful color themes and a little plant that grows with your progress.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start">
            <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 font-medium hover:opacity-90">
              Start focusing <ArrowRight size={16} />
            </Link>
            <a href="#personalize" className="inline-flex items-center rounded-xl glass-panel px-6 py-3 font-medium hover:bg-muted/50">
              Explore your space
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">No account needed. Works right in your browser.</p>
          <div><SocialProof /></div>
        </motion.div>
        <HeroPreview />
      </section>


      {/* Features */}
      <section id="features" className="scroll-mt-24 max-w-6xl mx-auto px-6 py-20">
        <motion.div {...fade} className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">Everything you need to stay consistent</h2>
          <p className="mt-3 text-muted-foreground">Simple on the surface, with the details that keep you coming back.</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fade} transition={{ duration: 0.5, delay: (i % 4) * 0.06 }} className="glass-panel rounded-2xl p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary mb-4"><Icon size={20} /></span>
              <h3 className="font-serif text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>


      {/* Aesthetic scenes */}
      <section id="personalize" className="scroll-mt-24 max-w-6xl mx-auto px-6 pt-16 pb-8">
        <div id="themes" className="scroll-mt-24" />
        <motion.div {...fade} className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">Make it your space</h2>
          <p className="mt-2 text-xs uppercase tracking-widest text-primary">Ambient scenes</p>
          <p className="mt-3 text-muted-foreground">Choose an ambient scene for your surroundings, then a color theme for your interface. Falling petals, warm firelight and twinkling stars set the mood.</p>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {SCENES.filter(sc => sc.id !== 'default').map((sc, i) => (
            <motion.div key={sc.id} {...fade} transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}>
              <Link
                to={sc.pro ? '/app?upgrade=1' : `/app?scene=${sc.id}`}
                className="group relative block h-36 rounded-2xl overflow-hidden border border-border/50 shadow-sm"
                style={{ background: theme === 'dark' ? sc.dark : sc.light, backgroundSize: sc.size }}
              >
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
                  {sc.particles && Array.from({ length: 7 }, (_, j) => <span key={j} className="landing-scene-detail absolute" style={{ left: `${12 + j * 12}%`, top: `${15 + (j * 23) % 55}%`, animationDelay: `${-j * .7}s`, color: sc.particles === 'petals' ? '#d45b89' : sc.particles === 'leaves' ? '#a75a25' : '#fff8cf' }}>{sc.particles === 'petals' ? '✿' : sc.particles === 'leaves' ? '◆' : '✦'}</span>)}
                </div>
                <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-2 py-1 font-serif text-xl timer-digits text-white">25:00</span>
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/65 px-3 py-2 text-sm text-white backdrop-blur-sm">
                  {sc.label}
                  {sc.pro ? <span className="text-[10px] rounded-full bg-white/25 px-2 py-0.5">Pro</span> : <span className="text-[10px] opacity-80 group-hover:opacity-100">Try it →</span>}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <ColorShowcase />

      <section id="garden" className="scroll-mt-24 max-w-6xl mx-auto px-6 py-16">
        <div className="glass-panel rounded-3xl p-6 sm:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary">Your focus garden</p>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl font-semibold">Grow with every focus session</h2>
            <p className="mt-4 text-muted-foreground">Every 120 minutes of completed focus grows a mature plant. Collect botanical varieties, name your plants, choose pots and create a little garden that feels like yours.</p>
            <p className="mt-3 text-sm text-muted-foreground">Three plant varieties are free. Pro unlocks Lavender, Sakura, Orchid and more decorations.</p>
            <Link to="/app" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-3 font-medium">Start growing <ArrowRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-4 rounded-2xl bg-muted/50 p-3 sm:p-6" aria-label="Sample garden collection">
            {(['monstera', 'succulent', 'fern', 'lavender', 'sakura', 'orchid'] as const).map((plant, i) => <div key={plant} className="rounded-xl bg-background/80 p-2 text-center"><PlantArt plant={plant} className="mx-auto w-full max-w-24" potColor={['#bd8065','#ded6c5','#8da48a'][i % 3]} /><p className="text-xs font-medium capitalize">{plant}</p><p className="text-xs text-muted-foreground">{i < 3 ? 'Free' : 'Pro'}</p></div>)}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24 max-w-4xl mx-auto px-6 py-20">
        <motion.div {...fade} className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">Simple pricing</h2>
          <p className="mt-3 text-muted-foreground">{import.meta.env.VITE_PAYMENTS_ENABLED === 'true' ? 'Start free. Upgrade when you want more. No auto-renewal.' : 'Start free today. Pro purchases are coming soon.'}</p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-5">
          <motion.div {...fade} className="glass-panel rounded-3xl p-7 flex flex-col">
            <h3 className="font-serif text-xl font-semibold">Free</h3>
            <p className="mt-2 font-serif text-4xl timer-digits">₹0</p>
            <ul className="mt-5 space-y-2.5 text-sm flex-1">
              {FREE_FEATURES.map(f => <li key={f} className="flex gap-2"><Check size={16} className="text-primary shrink-0 mt-0.5" />{f}</li>)}
            </ul>
            <Link to="/app" className="mt-7 inline-flex justify-center rounded-xl bg-muted px-5 py-3 text-sm font-medium hover:bg-muted/70">Start free</Link>
          </motion.div>

          <motion.div {...fade} transition={{ duration: 0.5, delay: 0.08 }} className="glass-panel rounded-3xl p-7 flex flex-col ring-2 ring-primary/50 relative">
            <span className="absolute -top-3 left-7 rounded-full bg-primary text-primary-foreground text-xs px-3 py-1">Full experience</span>
            <h3 className="font-serif text-xl font-semibold">Pro</h3>
            <p className="mt-2 font-serif text-4xl timer-digits">₹{PLANS.monthly.price}<span className="text-base font-normal text-muted-foreground">/month</span></p>
            <p className="text-xs text-muted-foreground mt-1">
              or ₹{PLANS.yearly.price}/year · ₹{PLANS.lifetime.price} lifetime
            </p>
            <ul className="mt-5 space-y-2.5 text-sm flex-1">
              <li className="flex gap-2 text-muted-foreground"><Check size={16} className="text-primary shrink-0 mt-0.5" />Everything in Free</li>
              {PRO_FEATURES.map(f => <li key={f} className="flex gap-2"><Check size={16} className="text-primary shrink-0 mt-0.5" />{f}</li>)}
            </ul>
            <Link to="/app?upgrade=1" className="mt-7 inline-flex justify-center rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-medium hover:opacity-90">{import.meta.env.VITE_PAYMENTS_ENABLED === 'true' ? 'Get Pro' : 'Preview Pro features'}</Link>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 max-w-2xl mx-auto px-6 py-20">
        <motion.h2 {...fade} className="font-serif text-3xl md:text-4xl font-semibold text-center mb-10">Questions</motion.h2>
        <div className="space-y-3">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group glass-panel rounded-2xl px-5 py-4">
              <summary className="cursor-pointer list-none flex justify-between items-center font-medium">
                {q}
                <span className="text-primary text-xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <motion.div {...fade} className="glass-panel rounded-3xl px-8 py-14 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">Ready for your first session?</h2>
          <p className="mt-3 text-muted-foreground">Open the timer and start. It takes less than five seconds.</p>
          <Link to="/app" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-7 py-3 font-medium hover:opacity-90">
            Start focusing <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-8 md:items-start md:justify-between">
          <div className="max-w-xs">
            <p className="font-serif text-lg font-semibold">🍅 Cozy Flow</p>
            
<p className="mt-2 text-sm text-muted-foreground">
              A calm Pomodoro timer, made with ❤️ by{" "}
            <a
              href="https://shreyacodes.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-foreground transition-colors"
            >
              Shreya
            </a>.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 md:gap-14 text-sm">
            <div className="flex flex-col gap-2">
              <span className="font-medium">Product</span>
              <a href="#features" className="text-muted-foreground hover:text-foreground">Features</a>
              <a href="#personalize" className="text-muted-foreground hover:text-foreground">Personalize</a>
              <a href="#garden" className="text-muted-foreground hover:text-foreground">Focus garden</a>
              <a href="#pricing" className="text-muted-foreground hover:text-foreground">Pricing</a>
              <a href="#faq" className="text-muted-foreground hover:text-foreground">FAQ</a>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-medium">Cozy Flow</span>
              <Link to="/app" className="text-muted-foreground hover:text-foreground">Open app</Link>
              <Link to="/sponsor" className="text-muted-foreground hover:text-foreground">Sponsor us</Link>
            </div>
            <div className="flex flex-col gap-2">
            <span className="font-medium">Legal</span>
                          <Link to="/privacy" className="text-muted-foreground hover:text-foreground">Privacy</Link>
                          <Link to="/terms" className="text-muted-foreground hover:text-foreground">Terms</Link>
                          <Link to="/refund" className="text-muted-foreground hover:text-foreground">Refunds</Link>
                          <Link to="/contact" className="text-muted-foreground hover:text-foreground">Contact</Link>
                        </div>
                      </div>
                    </div>
                    <div id="embed" className="scroll-mt-24 max-w-6xl mx-auto px-6 pb-6">
                      <details className="max-w-md text-sm text-muted-foreground">
                        <summary className="cursor-pointer hover:text-foreground">Notion embed</summary>
                        <p className="mt-2">Copy this link into a Notion page and choose Create embed to use the focus timer there.</p>
                        <EmbedLink />
                      </details>
                    </div>
                    <p className="text-center text-xs text-muted-foreground pb-8">© {new Date().getFullYear()} Cozy Flow</p>
                  </footer>
                </div>
              );
            };
            
 export default Landing;
            