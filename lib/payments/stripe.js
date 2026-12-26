import 'server-only';
import crypto from 'node:crypto';

const STRIPE_API = 'https://api.stripe.com/v1';

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function stripeCurrency() {
  return String(process.env.STRIPE_CURRENCY || 'pkr').toLowerCase();
}

export function matchesStripeFeeSession(session, payment, fee) {
  return session.payment_status === 'paid'
    && session.id === payment.provider_session_id
    && payment.provider === 'stripe'
    && fee.id === payment.fee_id
    && fee.student_id === payment.student_id
    && Number(fee.amount) === Number(payment.amount)
    && session.amount_total === Math.round(Number(payment.amount) * 100)
    && session.currency === payment.currency
    && session.metadata?.fee_id === fee.id
    && session.metadata?.student_id === fee.student_id;
}

export function siteOrigin(request) {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  if (configured) return configured;
  if (request?.url) {
    try {
      return new URL(request.url).origin;
    } catch {
      // fall through
    }
  }
  return 'http://localhost:3000';
}

/**
 * Create a Stripe Checkout Session for a fee invoice. The amount always comes
 * from the server-side fee row, never from the client.
 */
export async function createStripeCheckoutSession({ fee, student, request }) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    const err = new Error('gateway_not_configured');
    err.code = 'gateway_not_configured';
    throw err;
  }

  const amount = Number(fee.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    const err = new Error('invalid_amount');
    err.code = 'invalid_amount';
    throw err;
  }

  const origin = siteOrigin(request);
  const invoiceNo = fee.invoice_no || `INV-${String(fee.id).slice(0, 8)}`;
  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('success_url', `${origin}/fees?payment=success&session_id={CHECKOUT_SESSION_ID}`);
  params.set('cancel_url', `${origin}/fees?payment=cancelled`);
  params.set('client_reference_id', String(fee.id));
  params.set('metadata[fee_id]', String(fee.id));
  params.set('metadata[student_id]', String(fee.student_id));
  params.set('metadata[invoice_no]', invoiceNo);
  params.set('line_items[0][quantity]', '1');
  params.set('line_items[0][price_data][currency]', stripeCurrency());
  params.set('line_items[0][price_data][unit_amount]', String(Math.round(amount * 100)));
  params.set(
    'line_items[0][price_data][product_data][name]',
    `Fee ${invoiceNo} — ${student?.full_name || 'Student'}${student?.class_name ? ` (${student.class_name})` : ''}`
  );
  if (student?.email) {
    params.set('customer_email', student.email);
  }

  const res = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload?.error?.message || `stripe_${res.status}`);
    err.code = 'gateway_error';
    err.status = res.status;
    throw err;
  }
  if (!payload.id || !payload.url) {
    const err = new Error('stripe_invalid_session');
    err.code = 'gateway_error';
    throw err;
  }
  return payload;
}

/**
 * Retrieve a Checkout Session server-side (used as a fallback confirmation
 * right after redirect if the webhook has not arrived yet).
 */
export async function retrieveStripeCheckoutSession(sessionId) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    const err = new Error('gateway_not_configured');
    err.code = 'gateway_not_configured';
    throw err;
  }
  const res = await fetch(`${STRIPE_API}/checkout/sessions/${encodeURIComponent(String(sessionId))}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload?.error?.message || `stripe_${res.status}`);
    err.code = 'gateway_error';
    throw err;
  }
  return payload;
}

/**
 * Verify a Stripe webhook signature header (`t=...,v1=...`) against the raw
 * request body. Returns boolean; never throws.
 */
export function verifyStripeSignature({ rawBody, signatureHeader, secret, tolerance = 300 }) {
  if (!signatureHeader || !secret) return false;
  const parts = String(signatureHeader)
    .split(',')
    .map((part) => part.trim().split('='));
  const timestamp = parts.find(([k]) => k === 't')?.[1];
  const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!timestamp || !signatures.length) return false;

  const timestampNum = Number(timestamp);
  if (!Number.isFinite(timestampNum)) return false;
  if (tolerance > 0) {
    const age = Math.abs(Math.floor(Date.now() / 1000) - timestampNum);
    if (age > tolerance) return false;
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  return signatures.some((sig) => {
    try {
      const a = Buffer.from(expected, 'utf8');
      const b = Buffer.from(sig, 'utf8');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}
