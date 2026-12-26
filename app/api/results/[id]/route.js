import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const STAFF_ROLES = new Set(['teacher', 'admin', 'principal']);

function gradeFor(marks, total) {
  const pct = total > 0 ? (marks / total) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'E';
}

// Teachers may only modify results for students in classes they teach.
// Admin and principal can modify any result.
async function teacherOwnsStudent(db, teacherId, studentId) {
  const { data: student, error } = await db
    .from('profiles')
    .select('class_name, section')
    .eq('id', studentId)
    .eq('role', 'student')
    .maybeSingle();
  if (error || !student) return false;
  const { data: cls, error: clsError } = await db
    .from('classes')
    .select('id')
    .eq('teacher_id', teacherId)
    .eq('name', student.class_name)
    .eq('section', student.section)
    .maybeSingle();
  return !clsError && !!cls;
}

export async function PATCH(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const input = body?.marks;
    const marks = typeof input === 'number' || (typeof input === 'string' && input.trim())
      ? Number(input)
      : NaN;
    if (!Number.isFinite(marks) || marks < 0) {
      return NextResponse.json({ error: 'invalid_marks' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data: existing, error: readError } = await db
      .from('results')
      .select('id, total, student_id')
      .eq('id', id)
      .maybeSingle();
    if (readError) throw readError;
    if (!existing) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    const total = Number(existing.total) || 100;
    // Teacher ownership check: only allow if the student is in a class the teacher teaches
    if (profile.role === 'teacher') {
      const owns = await teacherOwnsStudent(db, profile.id, existing.student_id);
      if (!owns) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
    }

    if (marks > total) {
      return NextResponse.json({ error: 'marks_exceed_total' }, { status: 400 });
    }

    const { data, error } = await db
      .from('results')
      .update({ marks, grade: gradeFor(marks, total) })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    await logAudit({
      profile,
      action: 'result.updated',
      entityType: 'result',
      entityId: data.id,
      summary: `Updated result ${id} to ${marks}/${total} (${data.grade})`,
      metadata: { marks, total, grade: data.grade },
      request,
    });

    return NextResponse.json({ result: data });
  } catch (err) {
    console.error('PATCH /api/results/[id]', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
