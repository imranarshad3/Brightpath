import { matchesHomeworkAudience } from '@/lib/homework-audience';
import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const status = body.status === 'Submitted' ? 'Submitted' : 'Pending';

    const db = supabaseAdmin();

    const { data: task, error: taskError } = await db
      .from('homework')
      .select('id, section, class_name')
      .eq('id', id)
      .maybeSingle();

    if (taskError) throw taskError;
    if (!task) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    // Students can only toggle homework assigned to their own audience.
    if (profile.role === 'student' && !matchesHomeworkAudience(task, profile)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { data, error } = await db
      .from('homework_submissions')
      .upsert(
        {
          homework_id: id,
          student_id: profile.id,
          status,
          stars: status === 'Submitted' ? 20 : 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'homework_id,student_id' }
      )
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      profile,
      action: 'homework.status_updated',
      entityType: 'homework',
      entityId: id,
      summary: `Homework ${id} marked ${status}`,
      metadata: { status },
      request,
    });

    return NextResponse.json({ submission: data });
  } catch (err) {
    console.error('PATCH /api/homework/[id]', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
