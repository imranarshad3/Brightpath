import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionLabel } from '../../../lib/auth';
import { supabaseAdmin } from '../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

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

    const homework = (tasks || []).map((task) => {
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
