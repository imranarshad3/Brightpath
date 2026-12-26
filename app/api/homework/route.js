import { matchesHomeworkAudience } from '@/lib/homework-audience';
import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionLabel } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const AUTHOR_ROLES = new Set(['teacher', 'admin', 'principal']);

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const db = supabaseAdmin();
    const section = sectionLabel(profile.section);

    const [{ data: tasks, error: taskError }, { data: submissions, error: subError }] =
      await Promise.all([
        db.from('homework').select('*').eq('section', section).order('due_date', { ascending: true }),
        db
          .from('homework_submissions')
          .select('homework_id, status, stars, updated_at')
          .eq('student_id', profile.id),
      ]);

    if (taskError) throw taskError;
    if (subError) throw subError;

    const byHomework = new Map((submissions || []).map((s) => [s.homework_id, s]));

    const visibleTasks = profile.role === 'student'
      ? (tasks || []).filter((task) => matchesHomeworkAudience(task, profile))
      : (tasks || []);
    const homework = visibleTasks.map((task) => {
      const sub = byHomework.get(task.id);
      return {
        ...task,
        status: sub?.status || 'Pending',
        stars: sub?.stars || 0,
        updated_at: sub?.updated_at || null,
      };
    });

    return NextResponse.json({ homework, section });
  } catch (err) {
    console.error('GET /api/homework', err);
    return NextResponse.json({ error: 'homework_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!AUTHOR_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const section = String(body.section || 'Middle');
    const className = String(body.className || '').trim();
    const subject = String(body.subject || '').trim();
    const title = String(body.title || '').trim();
    const dueDate = String(body.dueDate || '').trim();

    if (!className || !subject || !title) {
      return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
    }
    if (!['Primary', 'Middle', 'Secondary'].includes(section)) {
      return NextResponse.json({ error: 'invalid_section' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('homework')
      .insert({
        class_name: className,
        section,
        subject,
        title,
        title_ur: body.titleUr || null,
        due_date: dueDate || new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10),
        created_by: profile.full_name || 'Faculty',
        teacher_id: profile.id,
      })
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      profile,
      action: 'homework.assigned',
      entityType: 'homework',
      entityId: data.id,
      summary: `Assigned ${subject} homework to ${className}`,
      metadata: { section, className, dueDate: data.due_date },
      request,
    });

    // Students in the class can see it straight away in their portal.
    return NextResponse.json({ homework: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/homework', err);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
}
