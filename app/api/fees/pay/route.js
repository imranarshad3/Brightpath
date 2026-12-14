import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../../../lib/auth';
import { supabaseAdmin } from '../../../../../../lib/supabase/admin';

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

    // Get the fee invoice
    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*, student_id')
      .eq('id', invoiceId)
      .maybeSingle();

    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }

    // Verify ownership (student paying their own fee, or staff)
    const { data: requesterProfile } = await db
      .from('profiles')
      .select('role')
      .eq('clerk_user_id', profile.clerk_user_id || profile.id)
      .maybeSingle();

    const isOwner = fee.student_id === profile.id;
    const isStaff = requesterProfile && ['teacher', 'admin', 'principal', 'accountant'].includes(requesterProfile.role);

    if (!isOwner && !isStaff) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    // If online payment gateway is configured, create payment intent
    let paymentResult = null;
    if (gateway && gateway !== 'none') {
      // In production, integrate with JazzCash/Easypaisa/Stripe here
      // For now, simulate a successful payment
      paymentResult = {
        transactionId: `TXN-${Date.now()}`,
        gateway,
        status: 'completed',
        amount: amount || fee.amount,
      };
    }

    // Update fee status
    const { data: updatedFee, error: updateError } = await db
      .from('fees')
      .update({
        status: 'Paid',
        paid_at: new Date().toISOString(),
      })
      .eq('id', invoiceId)
      .select()
      .single();

    if (updateError) throw updateError;

    // Create notification
    await db.from('notifications').insert({
      user_id: profile.id,
      title: 'Fee Payment Received',
      title_ur: 'فیس ادائیگی موصول ہوئی',
      body: `Invoice ${invoiceId} has been marked as paid.`,
      body_ur: `انوائس ${invoiceId} ادا شدہ نشان زد کر دی گئی ہے۔`,
      type: 'fee',
      related_id: invoiceId,
    });

    return NextResponse.json({
      fee: updatedFee,
      payment: paymentResult,
      receiptUrl: `/api/fees/receipt/${invoiceId}`,
    }, { status: 200 });
  } catch (err) {
    console.error('POST /api/fees/pay', err);
    return NextResponse.json({ error: 'payment_failed' }, { status: 500 });
  }
}
