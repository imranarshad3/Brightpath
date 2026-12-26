import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId') || profile.id;
    const courseId = searchParams.get('courseId');

    const db = supabaseAdmin();
    let query = db
      .from('lesson_progress')
      .select('*')
      .eq('student_id', studentId);

    if (courseId) {
      query = query.eq('course_id', courseId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const rows = Array.isArray(data) ? data : [];
    const completedCount = rows.filter((r) => r.completed).length;
    const totalCount = rows.length;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return NextResponse.json({
      progress: rows,
      summary: { completedCount, totalCount, percentage },
    });
  } catch (err) {
    console.error('GET /api/lessons/progress', err);
    return NextResponse.json({ error: 'fetch_failed' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const lessonId = String(body.lessonId || body.lesson_id || '').trim();
    const courseId = body.courseId || body.course_id || null;
    const completed = body.completed !== false;

    if (!lessonId) {
      return NextResponse.json({ error: 'missing_lesson_id' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const payload = {
      student_id: profile.id,
      lesson_id: lessonId,
      course_id: courseId,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    };

    const { data, error } = await db
      .from('lesson_progress')
      .upsert(payload, { onConflict: 'student_id,lesson_id' })
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      profile,
      action: 'lesson.progress_updated',
      entityType: 'lesson_progress',
      entityId: lessonId,
      summary: `${completed ? 'Completed' : 'Unmarked'} lesson ${lessonId}`,
      metadata: { courseId, completed },
      request,
    });

    return NextResponse.json({ progress: data });
  } catch (err) {
    console.error('POST /api/lessons/progress', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
