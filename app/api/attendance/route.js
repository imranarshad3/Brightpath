import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canMarkAttendance } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const STATUS = { P: 'Present', A: 'Absent', L: 'Late' };

async function teacherRoster(profile) {
  const db = supabaseAdmin();
  const { data: classes, error: classError } = await db.from('classes')
    .select('name, section').eq('teacher_id', profile.id);
  if (classError) throw classError;
  const owned = classes || [];
  if (!owned.length) return new Set();
  const { data: students, error: studentError } = await db.from('profiles')
    .select('id, class_name, section').eq('role', 'student').in('class_name', owned.map((c) => c.name));
  if (studentError) throw studentError;
  return new Set((students || [])
    .filter((student) => owned.some((c) => c.name === student.class_name && c.section === student.section))
    .map((student) => student.id));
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

    const entries = Object.entries(records).filter(([, v]) => Object.hasOwn(STATUS, v));
    if (!entries.length) return NextResponse.json({ error: 'no_records' }, { status: 400 });

    if (profile.role === 'teacher') {
      const allowed = await teacherRoster(profile);
      if (Object.keys(records).some((studentId) => !allowed.has(studentId))) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
    }

    const rows = entries.map(([studentId, mark]) => ({
      student_id: studentId,
      date,
      status: STATUS[mark],
    }));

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
