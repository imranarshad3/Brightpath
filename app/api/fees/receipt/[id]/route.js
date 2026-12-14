import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../../../../../lib/auth';
import { supabaseAdmin } from '../../../../../../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { id } = await params;
    const db = supabaseAdmin();

    const { data: fee, error: feeError } = await db
      .from('fees')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (feeError) throw feeError;
    if (!fee) {
      return NextResponse.json({ error: 'invoice_not_found' }, { status: 404 });
    }

    const { data: student } = await db
      .from('profiles')
      .select('*')
      .eq('id', fee.student_id)
      .maybeSingle();

    // Verify access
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

    // Return receipt data (client will generate PDF or we return base64)
    return NextResponse.json({
      receipt: {
        invoiceId: fee.id,
        studentName: student?.full_name || 'N/A',
        className: student?.class_name || 'N/A',
        amount: fee.amount,
        status: fee.status,
        paidAt: fee.paid_at,
        invoiceNo: fee.invoice_no,
        dueDate: fee.due_date,
      },
      school: {
        name: 'BrightPath School',
        campus: 'Lahore',
        academicYear: '2026–2027',
      },
    });
  } catch (err) {
    console.error('GET /api/fees/receipt/[id]', err);
    return NextResponse.json({ error: 'receipt_failed' }, { status: 500 });
  }
}
