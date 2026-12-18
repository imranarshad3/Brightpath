import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { FINANCE_ROLES, canSettleInvoice } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';
import {
  createStripeCheckoutSession,
  isStripeConfigured,
  stripeCurrency,
} from '@/lib/payments/stripe';

export const dynamic = 'force-dynamic';

/**
 * GET /api/fees/checkout
 * Reports whether the online gateway is configured for this deployment. When
 * `session_id` is passed it also returns the local payment-session status for
 * the signed-in owner or finance staff.
 */
export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');
    const configured = isStripeConfigured();
    const payload = {
      provider: 'stripe',
      configured,
      currency: stripeCurrency(),
    };

    if (sessionId) {
      const db = supabaseAdmin();
      const { data: payment, error } = await db
        .from('fee_payments')
        .select('id, fee_id, student_id, initiated_by, amount, currency, status, checkout_url, paid_at, provider_session_id')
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
      if (!isFinance && payment.student_id !== profile.id && payment.initiated_by !== profile.id && !guardianLinked) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }

      payload.session = {
        id: payment.id,
        feeId: payment.fee_id,
        sessionId: payment.provider_session_id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        paidAt: payment.paid_at,
      };
    }

    return NextResponse.json(payload);
  } catch (err) {
    console.error('GET /api/fees/checkout', err);
    return NextResponse.json({ error: 'checkout_status_failed' }, { status: 500 });
  }
}

/**
 * POST /api/fees/checkout
 * Creates a hosted Stripe Checkout Session for an unpaid invoice owned by the
 * caller (or their linked child). Returns 503 gateway_not_configured when no
 * Stripe key is configured — never simulates a successful payment.
 */
export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const invoiceId = String(body.invoiceId || '').trim();
    if (!invoiceId) {
      return NextResponse.json({ error: 'invoice_required' }, { status: 400 });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          error: 'gateway_not_configured',
          message: 'Online card payments are not enabled on this deployment yet.',
          configured: false,
          provider: 'stripe',
        },
        { status: 503 }
      );
    }

    const db = supabaseAdmin();
    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*')
      .eq('id', invoiceId)
      .maybeSingle();
    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }

    let guardianLinked = false;
    if (profile.role === 'parent' && fee.student_id !== profile.id) {
      const { data: link } = await db
        .from('student_guardians')
        .select('id')
        .eq('parent_id', profile.id)
        .eq('student_id', fee.student_id)
        .maybeSingle();
      guardianLinked = Boolean(link);
    }
    if (!canSettleInvoice({ profile, fee, guardianLinked })) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (fee.status === 'Paid') {
      return NextResponse.json({ error: 'already_paid' }, { status: 409 });
    }

    const { data: student } = await db
      .from('profiles')
      .select('id, full_name, email, class_name')
      .eq('id', fee.student_id)
      .maybeSingle();

    let session;
    try {
      session = await createStripeCheckoutSession({ fee, student, request });
    } catch (err) {
      if (err.code === 'gateway_not_configured') {
        return NextResponse.json({ error: 'gateway_not_configured', configured: false }, { status: 503 });
      }
      if (err.code === 'invalid_amount') {
        return NextResponse.json({ error: 'invalid_amount' }, { status: 422 });
      }
      console.error('Stripe checkout error:', err?.message || err);
      return NextResponse.json({ error: 'gateway_error', message: err.message }, { status: 502 });
    }

    const { data: paymentRow, error: insertError } = await db
      .from('fee_payments')
      .insert({
        fee_id: fee.id,
        student_id: fee.student_id,
        initiated_by: profile.id,
        provider: 'stripe',
        provider_session_id: session.id,
        amount: Number(fee.amount),
        currency: stripeCurrency(),
        status: 'Pending',
        checkout_url: session.url,
        metadata: {
          invoice_no: fee.invoice_no || null,
          mode: session.mode || 'payment',
        },
      })
      .select()
      .single();
    if (insertError) throw insertError;

    await logAudit({
      profile,
      action: 'fee.checkout_created',
      entityType: 'fee_payment',
      entityId: paymentRow.id,
      summary: `Started online checkout for invoice ${fee.invoice_no || fee.id}`,
      metadata: { feeId: fee.id, sessionId: session.id, amount: Number(fee.amount) },
      request,
    });

    return NextResponse.json(
      {
        configured: true,
        provider: 'stripe',
        sessionId: session.id,
        checkoutUrl: session.url,
        payment: paymentRow,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/fees/checkout', err);
    return NextResponse.json({ error: 'checkout_failed' }, { status: 500 });
  }
}
