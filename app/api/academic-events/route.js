import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = supabaseAdmin();
    const { data, error } = await db
      .from('academic_events')
      .select('*')
      .order('event_date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) throw error;
    return NextResponse.json({ events: data || [] });
  } catch (err) {
    console.error('GET /api/academic-events', err);
    return NextResponse.json({ error: 'events_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { role } = profile;
    if (!['admin', 'principal', 'teacher'].includes(role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      title, title_ur, description, description_ur,
      event_date, start_time, end_time, category, section,
    } = body;

    if (!title || !event_date) {
      return NextResponse.json({ error: 'title_and_date_required' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('academic_events')
      .insert({
        title,
        title_ur: title_ur || null,
        description,
        description_ur: description_ur || null,
        event_date,
        start_time: start_time || null,
        end_time: end_time || null,
        category: category || 'general',
        section: section || 'All',
      })
      .select()
      .single();

    if (error) throw error;
    await logAudit({
      profile,
      action: 'event.created',
      entityType: 'academic_event',
      entityId: data.id,
      summary: `Scheduled event ${data.title} on ${data.event_date}`,
      metadata: { category: data.category, section: data.section },
      request,
    });
    return NextResponse.json({ event: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/academic-events', err);
    return NextResponse.json({ error: 'event_creation_failed' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { role } = profile;
    if (!['admin', 'principal'].includes(role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const ALLOWED_FIELDS = [
      'title',
      'title_ur',
      'description',
      'description_ur',
      'event_date',
      'start_time',
      'end_time',
      'category',
      'section',
    ];

    const body = await request.json().catch(() => ({}));
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'event_id_required' }, { status: 422 });
    }

    const updates = {};
    for (const key of ALLOWED_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'no_valid_fields' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('academic_events')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    await logAudit({
      profile,
      action: 'event.updated',
      entityType: 'academic_event',
      entityId: data.id,
      summary: `Updated event ${data.title}`,
      metadata: { fields: Object.keys(updates) },
      request,
    });
    return NextResponse.json({ success: true, event: data });
  } catch (err) {
    console.error('PATCH /api/academic-events', err);
    return NextResponse.json({ error: 'event_update_failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { role } = profile;
    if (!['admin', 'principal'].includes(role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'event_id_required' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { error } = await db.from('academic_events').delete().eq('id', id);

    if (error) throw error;
    await logAudit({
      profile,
      action: 'event.deleted',
      entityType: 'academic_event',
      entityId: id,
      summary: `Deleted event ${id}`,
      request,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/academic-events', err);
    return NextResponse.json({ error: 'event_delete_failed' }, { status: 500 });
  }
}
