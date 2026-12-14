import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../lib/auth';
import { supabaseAdmin } from '../../../../lib/supabase/admin';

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

    const { role } = profile;
    if (!['admin', 'principal', 'accountant'].includes(role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { fee_id, student_id, amount, method, reference } = body;

    if (!fee_id || !student_id || !amount || !method) {
      return NextResponse.json({ error: 'missing_required_fields' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('fee_transactions')
      .insert({
        fee_id,
        student_id,
        amount: Number(amount),
        method,
        reference: reference || null,
        status: 'Completed',
        paid_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Update the fee status to Paid
    await db
      .from('fees')
      .update({ status: 'Paid', paid_at: new Date().toISOString() })
      .eq('id', fee_id);

    return NextResponse.json({ transaction: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/fee-transactions', err);
    return NextResponse.json({ error: 'payment_failed' }, { status: 500 });
  }
}
