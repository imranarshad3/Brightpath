import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { FINANCE_ROLES, canSettleInvoice } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { settleFeeInvoice } from '@/lib/fees/settle';

export const dynamic = 'force-dynamic';

/**
 * Record a fee payment collected at the school desk (cash, bank transfer,
 * JazzCash/Easypaisa receipt already received). Online card payments go
 * through /api/fees/checkout and are only settled after a verified Stripe
 * callback — this route never invents a gateway reference.
 */
export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    // Desk payments are a staff ledger action. Students and guardians must
    // pay through the verified gateway checkout, never by self-marking paid.
    if (!FINANCE_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { invoiceId, paymentMethod, amount } = body;

    if (!invoiceId) {
      return NextResponse.json({ error: 'invoice_required' }, { status: 400 });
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

    if (amount !== undefined && amount !== null) {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount !== Number(fee.amount)) {
        return NextResponse.json({ error: 'invalid_amount' }, { status: 422 });
      }
    }

    const methodLabel = String(paymentMethod || 'Bank Transfer').trim().slice(0, 60) || 'Bank Transfer';
    const paidAt = new Date().toISOString();

    const result = await settleFeeInvoice({
      db,
      fee,
      profile,
      method: methodLabel,
      reference: null,
      paidAt,
      request,
      auditAction: 'fee.desk_payment',
    });

    if (result.alreadyPaid) {
      return NextResponse.json({ error: 'already_paid' }, { status: 409 });
    }
    return NextResponse.json(
      {
        fee: result.fee,
        payment: { method: methodLabel, status: 'completed', gateway: null, reference: null },
        receiptUrl: `/api/fees/receipt/${invoiceId}`,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/fees/pay', err);
    return NextResponse.json({ error: 'payment_failed' }, { status: 500 });
  }
}
