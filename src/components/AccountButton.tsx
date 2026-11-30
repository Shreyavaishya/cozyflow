import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase, cloudEnabled, isGoogleEnabled } from '@/lib/supabase';
import { friendlyAuthError } from '@/lib/authErrors';
import type { useCloudSync } from '@/hooks/useCloudSync';

// Re-enable after transactional email delivery is configured.
const EMAIL_SIGN_IN_ENABLED = false;

type Props = ReturnType<typeof useCloudSync>;

const AccountButton = ({ session, status, errorMsg }: Props) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [googleOk, setGoogleOk] = useState(false);
  const [checkingGoogle, setCheckingGoogle] = useState(true);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError('');
    try {
      const { error } = await supabase!.auth.signOut({ scope: 'local' });
      if (error) throw error;
      setOpen(false);
    } catch {
      setSignOutError('Could not sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  // Only offer Google once it is switched on in Supabase, so nobody lands on an error page.
  useEffect(() => {
    if (!open || session || !cloudEnabled) return;
    let active = true;
    setCheckingGoogle(true);
    setErr('');
    isGoogleEnabled().then(ok => {
      if (active) { setGoogleOk(ok); setCheckingGoogle(false); }
    });
    return () => { active = false; };
  }, [open, session]);

  if (!cloudEnabled) return null;

  const sendLink = async () => {
    if (!email.trim()) return;
    setBusy(true); setErr('');
    const { error } = await supabase!.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) setErr(friendlyAuthError(error.message, googleOk)); else setSent(true);
  };

  const google = async () => {
    setGoogleBusy(true); setErr('');
    try {
      const { error } = await supabase!.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
    } catch {
      setErr('Google sign-in could not start. Please try again.');
    } finally {
      setGoogleBusy(false);
    }
  };

  const Icon = status === 'syncing' ? Loader2 : status === 'error' ? CloudOff : session ? Cloud : User;

  return (
    <>
      <motion.button
        onClick={() => { setSignOutError(''); setOpen(true); }}
        className="p-2 rounded-xl glass-panel text-muted-foreground hover:text-foreground"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        title={session ? 'Account' : 'Sign in to sync'}
      >
        <Icon size={18} className={status === 'syncing' ? 'animate-spin' : ''} />
      </motion.button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          {session ? (
            <>
              <DialogHeader>
                <DialogTitle>Your account</DialogTitle>
                <DialogDescription>
                  {session.user.email} · {status === 'synced' ? 'All synced' : status === 'syncing' ? 'Syncing…' : status === 'error' ? `Sync error: ${errorMsg || 'unknown'}` : 'Local only'}
                </DialogDescription>
              </DialogHeader>
              <button
                onClick={signOut}
                disabled={signingOut}
                className="w-full rounded-xl bg-muted px-4 py-2 text-sm hover:bg-muted/70 disabled:opacity-60"
              >
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
              {signOutError && <p role="alert" className="text-xs text-destructive">{signOutError}</p>}
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Sync across devices</DialogTitle>
                <DialogDescription>Sign in to save your streaks, stats and tasks.</DialogDescription>
              </DialogHeader>
              {EMAIL_SIGN_IN_ENABLED && sent ? (
                <p className="text-sm text-muted-foreground">Check your inbox for the sign-in link.</p>
              ) : (
                <div className="space-y-3">
                  {EMAIL_SIGN_IN_ENABLED && (<>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendLink()}
                    placeholder="you@email.com"
                    className="w-full bg-muted/50 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 ring-primary/30"
                  />
                  <button
                    onClick={sendLink}
                    disabled={busy}
                    className="w-full rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-60"
                  >
                    {busy ? 'Sending…' : 'Email me a magic link'}
                  </button>
                  </>)}
                  {checkingGoogle ? (
                    <p role="status" className="text-sm text-muted-foreground">Checking sign-in availability...</p>
                  ) : googleOk ? (
                    <button onClick={google} disabled={googleBusy} className="w-full rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-60">
                      {googleBusy ? 'Connecting...' : 'Continue with Google'}
                    </button>
                  ) : (
                    <p role="status" className="text-sm text-muted-foreground">Google sign-in is temporarily unavailable. Close and reopen this dialog to retry.</p>
                  )}
                  <p className="text-xs text-muted-foreground">You can also continue using Cozy Flow as a guest.</p>
                  {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AccountButton;