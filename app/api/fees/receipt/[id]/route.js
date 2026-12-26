import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { FINANCE_ROLES } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { currentAcademicYear, schoolDisplayName } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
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
    let guardianLinked = false;
    if (!isOwner && !isStaff && profile.role === 'parent') {
      const { data: link } = await db
        .from('student_guardians')
        .select('id')
        .eq('parent_id', profile.id)
        .eq('student_id', fee.student_id)
        .maybeSingle();
      guardianLinked = Boolean(link);
    }

    if (!isOwner && !isStaff && !guardianLinked) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    if (fee.status !== 'Paid') {
      return NextResponse.json({ error: 'receipt_unavailable' }, { status: 404 });
    }

    const [{ data: student, error: studentError }, { data: transactions, error: txError }] = await Promise.all([
      db.from('profiles').select('*').eq('id', fee.student_id).maybeSingle(),
      db
        .from('fee_transactions')
        .select('*')
        .eq('fee_id', fee.id)
        .eq('status', 'Completed')
        .order('paid_at', { ascending: false })
        .limit(1),
    ]);

    if (studentError || txError) throw studentError || txError;

    const tx = (transactions || [])[0] || null;

    return NextResponse.json({
      receipt: {
        invoiceId: fee.id,
        studentId: fee.student_id,
        studentName: student?.full_name || 'N/A',
        className: student?.class_name || 'N/A',
        section: student?.section || null,
        amount: tx?.amount ?? fee.amount,
        status: fee.status,
        paidAt: tx?.paid_at || fee.paid_at,
        invoiceNo: fee.invoice_no,
        dueDate: fee.due_date,
        method: tx?.method || null,
        reference: tx?.reference || null,
      },
      fee: {
        id: fee.id,
        invoiceNo: fee.invoice_no,
        amount: fee.amount,
        status: fee.status,
        dueDate: fee.due_date,
        paidAt: tx?.paid_at || fee.paid_at,
        method: tx?.method || null,
      },
      student: {
        name: student?.full_name || 'N/A',
        className: student?.class_name || 'N/A',
      },
      payment: tx
        ? {
            method: tx.method,
            reference: tx.reference,
            paidAt: tx.paid_at,
            amount: tx.amount,
          }
        : null,
      school: {
        name: schoolDisplayName(),
        campus: '',
        academicYear: currentAcademicYear(),
      },
    });
  } catch (err) {
    console.error('GET /api/fees/receipt/[id]', err);
    return NextResponse.json({ error: 'receipt_failed' }, { status: 500 });
  }
}
