import crypto from 'node:crypto';
import { PLAN_CONFIG, PlanId, admin, grantPro } from './_shared.js';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/**
 * Razorpay webhook: activates Pro even if the buyer closed the tab before the browser verified the payment.
 * Dashboard setup: Settings > Webhooks > URL https://YOUR-DOMAIN/api/razorpay-webhook,
 * a secret of your choice (same value as RAZORPAY_WEBHOOK_SECRET), and only the "order.paid" event.
 */
export async function POST(request: Request): Promise<Response> {
  if (process.env.PAYMENTS_ENABLED !== 'true') return json({ error: 'Payments temporarily unavailable' }, 503);
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return json({ error: 'Webhook is not configured' }, 500);

  // The signature is computed over the exact raw body, so read its bytes before parsing.
  try {
  const raw = Buffer.from(await request.arrayBuffer());
  const signature = request.headers.get('x-razorpay-signature') ?? '';
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const valid = /^[a-f0-9]{64}$/.test(signature) && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!valid) return json({ error: 'Invalid signature' }, 400);

  let event: any;
  try { event = JSON.parse(raw.toString("utf8")); } catch { return json({ error: 'Invalid JSON' }, 400); }

  if (!event || typeof event !== 'object' || Array.isArray(event)) return json({ error: 'Invalid event' }, 400);
  if (event.event !== 'order.paid') return json({ ok: true, ignored: true });

  const order = event.payload?.order?.entity;
  const payment = event.payload?.payment?.entity;
  const userId = order?.notes?.user_id as string | undefined;
  const plan = order?.notes?.plan as PlanId | undefined;

  // Not one of our orders (for example created elsewhere on the same Razorpay account): acknowledge and ignore.
  if (!order?.id || !payment?.id || typeof userId !== 'string' || !userId || typeof plan !== 'string' || !Object.prototype.hasOwnProperty.call(PLAN_CONFIG, plan)) return json({ ok: true, ignored: true });

  const cfg = PLAN_CONFIG[plan];
  if (typeof order.id !== 'string' || !/^order_[A-Za-z0-9]+$/.test(order.id)
      || typeof payment.id !== 'string' || !/^pay_[A-Za-z0-9]+$/.test(payment.id)
      || order.status !== 'paid' || order.currency !== 'INR'
      || order.amount !== cfg.amount || order.amount_paid !== cfg.amount
      || payment.order_id !== order.id || payment.status !== 'captured'
      || payment.currency !== 'INR' || payment.amount !== cfg.amount
      || payment.amount_refunded !== 0) {
    console.error('[webhook] payment validation failed');
    return json({ ok: true, status: 'rejected' });
  }

  const result = await grantPro(admin(), { orderId: order.id, paymentId: payment.id, userId, plan, amountPaid: order.amount_paid });

  // A 5xx makes Razorpay retry later. Rejected amounts are not retried.
  if (result.status === 'error') return json({ error: 'Activation failed, will retry' }, 500);
  if (result.status === 'rejected') console.error('[webhook] amount does not match plan', order.id);
  return json({ ok: true, status: result.status });
  } catch {
    return json({ error: 'Webhook processing failed, will retry' }, 500);
  }
}
