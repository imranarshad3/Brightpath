import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canManageExams } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';
import { getExamSchedules, normalizeExamPayload, notifyExamSchedule, shapeExam } from '@/lib/exams';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    const exams = await getExamSchedules({ profile });
    return NextResponse.json({ exams });
  } catch (err) {
    console.error('GET /api/exams', err);
    return NextResponse.json({ error: 'exams_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageExams(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { value, errors } = normalizeExamPayload(body, { partial: false });
    if (errors.length) {
      return NextResponse.json({ error: errors[0], errors }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('exam_schedules')
      .insert({ ...value, created_by: profile.id })
      .select()
      .single();
    if (error) throw error;

    if (body.notify !== false) {
      await notifyExamSchedule(db, data);
    }

    await logAudit({
      profile,
      action: 'exam.created',
      entityType: 'exam_schedule',
      entityId: data.id,
      summary: `Created exam paper ${value.exam_name} (${value.subject}) on ${value.exam_date}`,
      metadata: { section: value.section, className: value.class_name },
      request,
    });

    return NextResponse.json({ exam: shapeExam(data) }, { status: 201 });
  } catch (err) {
    console.error('POST /api/exams', err);
    return NextResponse.json({ error: 'exam_create_failed' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageExams(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const id = String(body.id || '').trim();
    if (!id) {
      return NextResponse.json({ error: 'exam_id_required' }, { status: 400 });
    }

    const { value, errors } = normalizeExamPayload(body, { partial: true });
    if (errors.length) {
      return NextResponse.json({ error: errors[0], errors }, { status: 422 });
    }
    if (!Object.keys(value).length) {
      return NextResponse.json({ error: 'no_valid_fields' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('exam_schedules')
      .update({ ...value, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    await logAudit({
      profile,
      action: 'exam.updated',
      entityType: 'exam_schedule',
      entityId: id,
      summary: `Updated exam paper ${data.exam_name} (${data.subject})`,
      metadata: { fields: Object.keys(value) },
      request,
    });

    return NextResponse.json({ exam: shapeExam(data) });
  } catch (err) {
    console.error('PATCH /api/exams', err);
    return NextResponse.json({ error: 'exam_update_failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageExams(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'exam_id_required' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { error } = await db.from('exam_schedules').delete().eq('id', id);
    if (error) throw error;

    await logAudit({
      profile,
      action: 'exam.deleted',
      entityType: 'exam_schedule',
      entityId: id,
      request,
    });

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/exams', err);
    return NextResponse.json({ error: 'exam_delete_failed' }, { status: 500 });
  }
}
