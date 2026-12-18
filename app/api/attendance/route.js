import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canMarkAttendance } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const STATUS = { P: 'Present', A: 'Absent', L: 'Late' };

async function teacherRoster(profile) {
  const db = supabaseAdmin();
  const { data: classes } = await db.from('classes').select('name, teacher_id');
  const owned = (classes || []).filter((c) => c.teacher_id === profile.id).map((c) => c.name);
  if (!owned.length) return new Set();
  const { data: students } = await db.from('profiles').select('id').eq('role', 'student').in('class_name', owned);
  return new Set((students || []).map((s) => s.id));
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });

    if (!canMarkAttendance(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const date = String(body.date || '').slice(0, 10);
    const records = body.records || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'invalid_date' }, { status: 400 });
    }

    const entries = Object.entries(records).filter(([, v]) => STATUS[v]);
    if (!entries.length) return NextResponse.json({ error: 'no_records' }, { status: 400 });

    let allowed = null;
    if (profile.role === 'teacher') allowed = await teacherRoster(profile);

    const rows = entries
      .filter(([studentId]) => !allowed || allowed.has(studentId))
      .map(([studentId, mark]) => ({
        student_id: studentId,
        date,
        status: STATUS[mark],
      }));

    if (!rows.length) {
      return NextResponse.json({ error: 'no_permitted_students' }, { status: 403 });
    }

    const { error } = await supabaseAdmin()
      .from('attendance')
      .upsert(rows, { onConflict: 'student_id,date' });
    if (error) throw error;

    await logAudit({
      profile,
      action: 'attendance.saved',
      entityType: 'attendance',
      summary: `Saved attendance for ${rows.length} student(s) on ${date}`,
      metadata: { date, count: rows.length },
      request,
    });

    return NextResponse.json({ saved: rows.length, date });
  } catch (err) {
    console.error('POST /api/attendance', err);
    return NextResponse.json({ error: 'save_failed' }, { status: 500 });
  }
}
