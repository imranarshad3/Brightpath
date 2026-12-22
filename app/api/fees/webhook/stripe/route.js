import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { settleFeeInvoice } from '@/lib/fees/settle';
import { matchesStripeFeeSession, verifyStripeSignature } from '@/lib/payments/stripe';

export const dynamic = 'force-dynamic';

/**
 * POST /api/fees/webhook/stripe
 * Receives Stripe Checkout / Payment Intent events. The raw body signature is
 * verified before anything is trusted; settlement is idempotent per session.
 */
export async function POST(request) {
  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get('stripe-signature');
  if (!secret) {
    return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 });
  }
  if (!verifyStripeSignature({ rawBody, signatureHeader: signature, secret })) {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  try {
    const type = event?.type;
    const object = event?.data?.object || {};
    const relevant = new Set([
      'checkout.session.completed',
      'checkout.session.async_payment_succeeded',
    ]);

    if (!relevant.has(type)) {
      return NextResponse.json({ received: true, ignored: type || 'unknown' });
    }

    if (type === 'checkout.session.completed' && object.payment_status && object.payment_status !== 'paid') {
      return NextResponse.json({ received: true, pending: true });
    }

    const sessionId = object.id;
    if (!sessionId) {
      return NextResponse.json({ error: 'session_id_missing' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data: payment, error: paymentError } = await db
      .from('fee_payments')
      .select('*')
      .eq('provider_session_id', sessionId)
      .maybeSingle();
    if (paymentError) throw paymentError;
    if (!payment) {
      return NextResponse.json({ received: true, ignored: 'unknown_session' });
    }
    if (payment.status === 'Completed') {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*')
      .eq('id', payment.fee_id)
      .maybeSingle();
    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ received: true, ignored: 'invoice_missing' });
    }

    if (!matchesStripeFeeSession(object, payment, fee)) {
      return NextResponse.json({ error: 'payment_mismatch' }, { status: 422 });
    }

    const paidAt = new Date().toISOString();
    const reference =
      object.payment_intent || object.invoice || object.id || null;

    const result = await settleFeeInvoice({
      db,
      fee,
      profile: null,
      method: 'Stripe Checkout',
      reference,
      paidAt,
      providerPaymentId: object.payment_intent || null,
      gatewayMetadata: {
        provider: 'stripe',
        sessionId,
        eventId: event.id || null,
        eventType: type,
      },
      auditAction: 'fee.gateway_paid',
    });

    if (result.alreadyPaid) {
      if (!result.payment) return NextResponse.json({ error: 'invoice_already_settled' }, { status: 409 });
      return NextResponse.json({ received: true, duplicate: true });
    }
    return NextResponse.json({ received: true, settled: true, feeId: fee.id });
  } catch (err) {
    console.error('POST /api/fees/webhook/stripe', err);
    return NextResponse.json({ error: 'webhook_failed' }, { status: 500 });
  }
}
