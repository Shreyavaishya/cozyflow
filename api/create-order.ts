import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PLAN_CONFIG, PlanId, getUser, razorpayAuth } from './_shared.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (process.env.PAYMENTS_ENABLED !== 'true') return res.status(503).json({ error: 'Paid upgrades are temporarily unavailable' });

  try {
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Please sign in first' });

  const plan = req.body?.plan as PlanId;
  const cfg = typeof plan === 'string' && Object.prototype.hasOwnProperty.call(PLAN_CONFIG, plan) ? PLAN_CONFIG[plan] : undefined;
  if (!cfg) return res.status(400).json({ error: 'Invalid plan' });

  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: razorpayAuth() },
    body: JSON.stringify({
      amount: cfg.amount,
      currency: 'INR',
      receipt: `cf_${Date.now()}`,
      notes: { user_id: user.id, plan },
    }),
  });
  const order = await r.json();
  if (!r.ok) return res.status(502).json({ error: 'Could not create order' });

  if (typeof order.id !== 'string' || !/^order_[A-Za-z0-9]+$/.test(order.id) || order.amount !== cfg.amount || order.currency !== 'INR') return res.status(502).json({ error: 'Invalid order response' });
  return res.status(200).json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch {
    return res.status(502).json({ error: 'Order creation temporarily unavailable' });
  }
}
