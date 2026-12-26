import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionKey } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const STAFF_ROLES = new Set(['teacher', 'admin', 'principal']);
const VALID_PROVIDERS = new Set(['zoom', 'meet', 'jitsi', 'custom']);
const VALID_STATUSES = new Set(['scheduled', 'live', 'ended']);

function isValidMeetingUrl(raw) {
  try {
    const parsed = new URL(String(raw || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sectionFilter = searchParams.get('section');
    const db = supabaseAdmin();

    let query = db.from('live_classes').select('*').order('scheduled_at', { ascending: true });
    if (sectionFilter) {
      query = query.eq('section', sectionFilter);
    }

    const { data, error } = await query;
    if (error) throw error;

    const rows = Array.isArray(data) ? data : [];
    const scoped = STAFF_ROLES.has(profile.role)
      ? rows
      : rows.filter((row) => !row.section || row.section === 'all' || row.section === profile.section);

    return NextResponse.json({ liveClasses: scoped });
  } catch (err) {
    console.error('GET /api/live-classes', err);
    return NextResponse.json({ error: 'fetch_failed' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const title = String(body.title || '').trim();
    const subject = String(body.subject || '').trim();
    const meetingUrl = String(body.meetingUrl || body.meeting_url || '').trim();
    const scheduledAt = String(body.scheduledAt || body.scheduled_at || '').trim();
    const provider = VALID_PROVIDERS.has(body.provider) ? body.provider : 'custom';
    const section = sectionKey(body.section) || 'all';
    const durationMin = Math.max(10, Math.min(240, Number(body.durationMin || body.duration_min) || 45));

    if (!title || !subject || !scheduledAt || !isValidMeetingUrl(meetingUrl)) {
      return NextResponse.json({ error: 'invalid_live_class_payload' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('live_classes')
      .insert({
        title,
        subject,
        section,
        class_name: body.className || body.class_name || null,
        provider,
        meeting_url: meetingUrl,
        scheduled_at: scheduledAt,
        duration_min: durationMin,
        status: 'scheduled',
        teacher_id: profile.id,
        teacher_name: profile.full_name || profile.email || 'Teacher',
      })
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      profile,
      action: 'live_class.created',
      entityType: 'live_class',
      entityId: data.id,
      summary: `Scheduled live class ${title}`,
      metadata: { subject, section, provider },
      request,
    });

    return NextResponse.json({ liveClass: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/live-classes', err);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const id = String(body.id || '').trim();
    if (!id) {
      return NextResponse.json({ error: 'missing_id' }, { status: 400 });
    }

    const updates = {};
    if (body.status && VALID_STATUSES.has(body.status)) {
      updates.status = body.status;
    }
    if (body.meetingUrl || body.meeting_url) {
      const nextUrl = String(body.meetingUrl || body.meeting_url).trim();
      if (!isValidMeetingUrl(nextUrl)) {
        return NextResponse.json({ error: 'invalid_meeting_url' }, { status: 400 });
      }
      updates.meeting_url = nextUrl;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'no_updates' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('live_classes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      profile,
      action: 'live_class.updated',
      entityType: 'live_class',
      entityId: id,
      summary: `Updated live class ${id}`,
      metadata: updates,
      request,
    });

    return NextResponse.json({ liveClass: data });
  } catch (err) {
    console.error('PATCH /api/live-classes', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'missing_id' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { error } = await db.from('live_classes').delete().eq('id', id);
    if (error) throw error;

    await logAudit({
      profile,
      action: 'live_class.deleted',
      entityType: 'live_class',
      entityId: id,
      summary: `Deleted live class ${id}`,
      request,
    });

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/live-classes', err);
    return NextResponse.json({ error: 'delete_failed' }, { status: 500 });
  }
}
