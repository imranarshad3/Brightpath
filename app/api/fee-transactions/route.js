import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { role } = profile;
    const db = supabaseAdmin();
    let query = db
      .from('fee_transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (!['admin', 'principal', 'accountant'].includes(role)) {
      query = query.eq('student_id', profile.id);
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ transactions: data || [] });
  } catch (err) {
    console.error('GET /api/fee-transactions', err);
    return NextResponse.json({ error: 'transactions_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    if (!['admin', 'principal', 'accountant'].includes(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { fee_id, student_id, amount, method, reference } = body;

    if (!fee_id || !student_id || amount === undefined || amount === null || !method) {
      return NextResponse.json({ error: 'missing_required_fields' }, { status: 422 });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'invalid_amount' }, { status: 422 });
    }

    const db = supabaseAdmin();

    const { data: fee, error: feeFetchError } = await db
      .from('fees')
      .select('id, student_id, status')
      .eq('id', fee_id)
      .maybeSingle();

    if (feeFetchError) throw feeFetchError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }
    if (fee.student_id !== student_id) {
      return NextResponse.json({ error: 'student_mismatch' }, { status: 422 });
    }
    if (fee.status === 'Paid') {
      return NextResponse.json({ error: 'already_paid' }, { status: 409 });
    }

    const paidAt = new Date().toISOString();
    const { data, error } = await db
      .from('fee_transactions')
      .insert({
        fee_id,
        student_id,
        amount: numericAmount,
        method: String(method).trim(),
        reference: reference || null,
        status: 'Completed',
        paid_at: paidAt,
      })
      .select()
      .single();

    if (error) throw error;

    const { error: feeUpdateError } = await db
      .from('fees')
      .update({ status: 'Paid', paid_at: paidAt })
      .eq('id', fee_id);

    if (feeUpdateError) throw feeUpdateError;

    await logAudit({
      profile,
      action: 'fee.transaction_recorded',
      entityType: 'fee',
      entityId: fee_id,
      summary: `Recorded fee transaction for invoice ${fee_id}`,
      metadata: { transactionId: data.id, amount: numericAmount, method },
      request,
    });

    return NextResponse.json({ transaction: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/fee-transactions', err);
    return NextResponse.json({ error: 'payment_failed' }, { status: 500 });
  }
}
