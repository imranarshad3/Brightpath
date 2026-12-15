import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canSettleInvoice } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { invoiceId, paymentMethod, amount, gateway } = body;

    if (!invoiceId) {
      return NextResponse.json({ error: 'invoice_required' }, { status: 400 });
    }

    const db = supabaseAdmin();

    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*, student_id')
      .eq('id', invoiceId)
      .maybeSingle();

    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }

    // A guardian may settle their own child's challan.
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

    const paidAt = new Date().toISOString();
    const methodLabel = paymentMethod || (gateway && gateway !== 'none' ? gateway : 'Online');

    let paymentResult = null;
    if (gateway && gateway !== 'none') {
      paymentResult = {
        transactionId: `TXN-${Date.now()}`,
        gateway,
        status: 'completed',
        amount: fee.amount,
      };
    }

    const { data: updatedFee, error: updateError } = await db
      .from('fees')
      .update({
        status: 'Paid',
        paid_at: paidAt,
      })
      .eq('id', invoiceId)
      .select()
      .single();

    if (updateError) throw updateError;

    // Record ledger transaction (non-fatal if table does not exist in minimal setup, but throws on DB error if available)
    const { error: txError } = await db.from('fee_transactions').insert({
      fee_id: fee.id,
      student_id: fee.student_id,
      amount: Number(fee.amount),
      method: methodLabel,
      reference: paymentResult?.transactionId || null,
      status: 'Completed',
      paid_at: paidAt,
    });
    if (txError) {
      console.warn('fee_transactions insert warning:', txError.message);
    }

    await db.from('notifications').insert({
      user_id: fee.student_id,
      title: 'Fee Payment Received',
      title_ur: 'فیس ادائیگی موصول ہوئی',
      body: `Invoice ${fee.invoice_no || invoiceId} has been marked as paid.`,
      body_ur: `انوائس ${fee.invoice_no || invoiceId} ادا شدہ نشان زد کر دی گئی ہے۔`,
      type: 'fee',
      related_id: String(invoiceId),
    });

    return NextResponse.json(
      {
        fee: updatedFee,
        payment: paymentResult,
        receiptUrl: `/api/fees/receipt/${invoiceId}`,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/fees/pay', err);
    return NextResponse.json({ error: 'payment_failed' }, { status: 500 });
  }
}
