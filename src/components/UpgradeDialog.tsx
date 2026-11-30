import { useEffect, useRef, useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { useStore, profileStorageKey } from '@/store/useStore';
import { loadRazorpay } from '@/lib/razorpay';
import { PLANS, PRO_FEATURES, PlanId } from '@/lib/plans';
import { useProStore } from '@/store/useProStore';
import type { Session } from '@supabase/supabase-js';

const paymentsEnabled = import.meta.env.VITE_PAYMENTS_ENABLED === 'true';

const UpgradeDialog = ({ session }: { session: Session | null }) => {
  const { upgradeOpen, setUpgradeOpen, isPro, proUntil, lifetime, load } = useProStore();
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [msg, setMsg] = useState('');

  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const receipt = useRef<{ userId: string; plan: PlanId; response: unknown } | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const userId = session?.user.id;
  const current = (id: string) => mounted.current && useStore.persist.getOptions().name === profileStorageKey(id);
  useEffect(() => {
    setPending(!!receipt.current && receipt.current.userId === userId);
    setMsg('');
  }, [userId]);

  const call = async (path: string, body: unknown, id: string) => {
    const auth = await supabase?.auth.getSession();
    const active = auth?.data.session;
    if (!current(id) || auth?.error || active?.user.id !== id) throw new Error('Sign in to the original payment account.');
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${active.access_token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? 'Something went wrong');
    return json;
  };

  const release = () => { lock.current = false; if (mounted.current) setBusy(null); };
  const verify = async (payment: NonNullable<typeof receipt.current>) => {
    try {
      const result = await call('/api/verify-payment', payment.response, payment.userId);
      if (result.ok !== true) throw new Error('Verification incomplete');
      if (!current(payment.userId)) return;
      await load(payment.userId);
      if (!current(payment.userId)) return;
      if (!useProStore.getState().isPro) throw new Error('Activation pending');
      receipt.current = null;
      setPending(false);
      setMsg('Pro is active. Thank you! 🎉');
    } catch {
      if (current(payment.userId)) setMsg('Payment verification is pending. Do not pay again. Retry verification or contact support with your Razorpay receipt.');
    } finally { release(); }
  };
  const retry = () => {
    const payment = receipt.current;
    if (lock.current || !payment || payment.userId !== userId) return;
    lock.current = true;
    setBusy(payment.plan);
    setMsg('Checking payment and Pro status…');
    void verify(payment);
  };

  const buy = async (plan: PlanId) => {
    if (!paymentsEnabled || lock.current || receipt.current) return;
    setMsg('');
    if (!session) { setMsg('Sign in first (account icon in the header), then upgrade.'); return; }
    const id = session.user.id;
    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;
    if (!keyId) { setMsg('Payments are not configured yet.'); return; }
    lock.current = true;
    setBusy(plan);
    setMsg('Opening secure checkout…');
    let settled = false;
    try {
      if (!(await loadRazorpay())) throw new Error('Could not load Razorpay. Check your connection.');
      const order = await call('/api/create-order', { plan }, id);
      if (!current(id)) { release(); return; }
      const rzp = new window.Razorpay({
        key: keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Cozy Flow',
        description: `Pro · ${PLANS[plan].label}`,
        prefill: { email: session.user.email },
        theme: { color: '#c4694a' },
        handler: (resp: unknown) => {
          if (settled) return;
          settled = true;
          const payment = { userId: id, plan, response: resp };
          receipt.current = payment;
          if (current(id)) {
            setPending(true);
            setMsg('Verifying payment and activating Pro…');
            void verify(payment);
          } else release();
        },
        modal: { ondismiss: () => {
          if (settled) return;
          settled = true;
          if (current(id)) setMsg('Checkout closed. If you were charged, check your receipt and contact support before paying again.');
          release();
        } },
      });
      rzp.on('payment.failed', () => {
        if (!settled && current(id)) setMsg('Payment attempt failed. Follow the checkout instructions. If charged, do not pay again.');
      });
      rzp.open();
    } catch (e) {
      if (current(id)) setMsg(e instanceof Error ? e.message : 'Could not open checkout.');
      release();
    }
  };

  return (
    <Dialog open={upgradeOpen} onOpenChange={open => { if (!lock.current) setUpgradeOpen(open); }}>
      <DialogContent className="flex max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md flex-col overflow-hidden rounded-xl p-4 sm:p-6">
        <DialogHeader className="shrink-0 pr-6 text-left">
          <DialogTitle className="flex items-center gap-2"><Crown size={18} className="text-primary" /> Cozy Flow Pro</DialogTitle>
          <DialogDescription>
            {isPro
              ? lifetime ? 'You have lifetime Pro. 💛' : `Pro active until ${new Date(proUntil!).toLocaleDateString()}. `
              : 'Unlock the full cozy experience.'}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-4">
        <ul className="space-y-1.5 text-sm">
          {PRO_FEATURES.map(f => (
            <li key={f} className="flex items-start gap-2"><Check size={14} className="mt-0.5 shrink-0 text-primary" />{f}</li>
          ))}
        </ul>

        {!lifetime && !paymentsEnabled && <p role="status" className="rounded-xl bg-muted p-3 text-sm">Pro purchases are coming soon. You can keep using Cozy Flow for free.</p>}
        {!lifetime && paymentsEnabled && !session && <p className="text-xs text-muted-foreground">Sign in using the account icon in the header before purchasing.</p>}
        {!lifetime && (
          <div className="grid gap-2">
            {(Object.keys(PLANS) as PlanId[]).map(id => (
              <button
                key={id}
                onClick={() => buy(id)}
                disabled={!paymentsEnabled || !!busy || pending || !!receipt.current}
                className="flex items-center justify-between rounded-xl bg-muted/60 hover:bg-muted px-4 py-3 text-left disabled:opacity-60"
              >
                <span>
                  <span className="block text-sm font-medium">{PLANS[id].label}</span>
                  <span className="block text-xs text-muted-foreground">{PLANS[id].blurb}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-base font-semibold">
                  {busy === id ? '…' : `₹${PLANS[id].price}`}<span className="text-xs font-normal text-muted-foreground">{PLANS[id].period}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        {!lifetime && paymentsEnabled && (
          <p className="text-[11px] text-muted-foreground">
            One-time payment, no auto-renewal. By paying you agree to the{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline">Terms</a> and{' '}
            <a href="/refund" target="_blank" rel="noopener noreferrer" className="underline">Refund Policy</a>.
          </p>
        )}
        </div>
        <div className="shrink-0 space-y-2 empty:hidden">
        {pending && <button disabled={!!busy} onClick={retry} className="rounded-xl bg-muted px-4 py-2 text-sm disabled:opacity-60">Retry verification</button>}
        {receipt.current && !pending && <p className="text-xs text-muted-foreground">Return to the original payment account to finish verification.</p>}
        {msg && <p role="status" aria-live="polite" className="text-xs text-muted-foreground">{msg}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpgradeDialog;
