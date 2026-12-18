import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionKey } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const AUTHOR_ROLES = new Set(['teacher', 'admin', 'principal']);

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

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
    const title = String(body.title || '').trim();
    const subject = String(body.subject || '').trim();
    const section = sectionKey(body.level || body.section);
    const duration = Number(String(body.duration || '').replace(/[^0-9]/g, '')) || null;

    if (!title || !subject || !section) {
      return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
    }

    const db = supabaseAdmin();

    let { data: course } = await db
      .from('courses')
      .select('id')
      .eq('section', section)
      .ilike('title', subject)
      .maybeSingle();

    if (!course) {
      const { data: created, error: courseError } = await db
        .from('courses')
        .insert({
          slug: `${section}-${slugify(subject)}-${Date.now().toString(36)}`,
          title: subject,
          section,
          level: section[0].toUpperCase() + section.slice(1),
        })
        .select('id')
        .single();
      if (courseError) throw courseError;
      course = created;
    }

    const { count } = await db
      .from('lessons')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', course.id);

    const { data, error } = await db
      .from('lessons')
      .insert({
        course_id: course.id,
        title,
        title_ur: body.titleUr || null,
        position: (count || 0) + 1,
        duration_min: duration,
      })
      .select()
      .single();
    if (error) throw error;

    await db
      .from('courses')
      .update({ lessons_count: (count || 0) + 1 })
      .eq('id', course.id);

    await logAudit({
      profile,
      action: 'lesson.created',
      entityType: 'lesson',
      entityId: data.id,
      summary: `Published lesson ${title}`,
      metadata: { section, subject },
      request,
    });

    return NextResponse.json({ lesson: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/lessons', err);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
}
