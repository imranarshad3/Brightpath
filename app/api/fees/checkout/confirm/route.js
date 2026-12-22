import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { FINANCE_ROLES } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { settleFeeInvoice } from '@/lib/fees/settle';
import { matchesStripeFeeSession, isStripeConfigured, retrieveStripeCheckoutSession } from '@/lib/payments/stripe';

export const dynamic = 'force-dynamic';

/**
 * POST /api/fees/checkout/confirm
 * Fallback confirmation after Stripe redirects back. Verifies the session
 * directly with Stripe before settling the invoice; safe to call repeatedly.
 */
export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const sessionId = String(body.sessionId || body.session_id || '').trim();
    if (!sessionId) {
      return NextResponse.json({ error: 'session_id_required' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data: payment, error } = await db
      .from('fee_payments')
      .select('*')
      .eq('provider_session_id', sessionId)
      .maybeSingle();
    if (error) throw error;
    if (!payment) {
      return NextResponse.json({ error: 'payment_session_not_found' }, { status: 404 });
    }

    const isFinance = FINANCE_ROLES.has(profile.role);
    let guardianLinked = false;
    if (!isFinance && profile.role === 'parent' && payment.student_id !== profile.id) {
      const { data: link } = await db
        .from('student_guardians')
        .select('id')
        .eq('parent_id', profile.id)
        .eq('student_id', payment.student_id)
        .maybeSingle();
      guardianLinked = Boolean(link);
    }
    if (
      !isFinance &&
      payment.student_id !== profile.id &&
      payment.initiated_by !== profile.id &&
      !guardianLinked
    ) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    if (payment.status === 'Completed') {
      return NextResponse.json({ status: 'Completed', payment });
    }
    if (!isStripeConfigured()) {
      return NextResponse.json({ error: 'gateway_not_configured', configured: false }, { status: 503 });
    }

    let session;
    try {
      session = await retrieveStripeCheckoutSession(sessionId);
    } catch (err) {
      console.error('Stripe session retrieve error:', err?.message || err);
      return NextResponse.json({ error: 'gateway_error' }, { status: 502 });
    }

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ status: payment.status || 'Pending', payment });
    }

    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*')
      .eq('id', payment.fee_id)
      .maybeSingle();
    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }

    if (!matchesStripeFeeSession(session, payment, fee)) {
      return NextResponse.json({ error: 'payment_mismatch' }, { status: 422 });
    }

    const paidAt = new Date().toISOString();
    const result = await settleFeeInvoice({
      db,
      fee,
      profile,
      method: 'Stripe Checkout',
      reference: session.payment_intent || session.id,
      paidAt,
      providerPaymentId: session.payment_intent || null,
      gatewayMetadata: { provider: 'stripe', sessionId: session.id, verifiedVia: 'confirm' },
      request,
      auditAction: 'fee.gateway_paid',
    });

    if (!result.payment) {
      return NextResponse.json({ error: 'invoice_already_settled' }, { status: 409 });
    }
    return NextResponse.json({ status: 'Completed', payment: result.payment });
  } catch (err) {
    console.error('POST /api/fees/checkout/confirm', err);
    return NextResponse.json({ error: 'confirm_failed' }, { status: 500 });
  }
}
