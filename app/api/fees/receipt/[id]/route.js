import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { currentAcademicYear } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

const FINANCE_ROLES = new Set(['admin', 'principal', 'accountant']);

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

    const isOwner = fee.student_id === profile.id;
    const isStaff = FINANCE_ROLES.has(profile.role);

    if (!isOwner && !isStaff) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { data: student } = await db
      .from('profiles')
      .select('*')
      .eq('id', fee.student_id)
      .maybeSingle();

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
        academicYear: currentAcademicYear(),
      },
    });
  } catch (err) {
    console.error('GET /api/fees/receipt/[id]', err);
    return NextResponse.json({ error: 'receipt_failed' }, { status: 500 });
  }
}
