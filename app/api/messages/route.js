import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const MAX_BODY = 2000;

async function namesFor(db, ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return new Map();
  const { data, error } = await db.from('profiles').select('id, full_name, role').in('id', unique);
  if (error) throw error;
  return new Map((data || []).map((p) => [p.id, p]));
}

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('messages')
      .select('id, sender_id, recipient_id, body, read_at, created_at')
      .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;

    const people = await namesFor(
      db,
      (data || []).flatMap((m) => [m.sender_id, m.recipient_id])
    );

    const messages = (data || []).map((m) => {
      const otherId = m.sender_id === profile.id ? m.recipient_id : m.sender_id;
      const other = people.get(otherId);
      return {
        id: m.id,
        senderId: m.sender_id,
        recipientId: m.recipient_id,
        senderName: people.get(m.sender_id)?.full_name || null,
        recipientName: people.get(m.recipient_id)?.full_name || null,
        otherName: other?.full_name || null,
        direction: m.sender_id === profile.id ? 'sent' : 'received',
        body: m.body,
        readAt: m.read_at,
        createdAt: m.created_at,
      };
    });

    return NextResponse.json({ messages });
  } catch (err) {
    console.error('GET /api/messages', err);
    return NextResponse.json({ error: 'messages_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (profile.role !== 'parent') {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const text = String(body.body || '').trim();
    const childId = String(body.childId || '').trim();
    if (!text || text.length > MAX_BODY) {
      return NextResponse.json({ error: 'invalid_message' }, { status: 400 });
    }
    if (!childId) {
      return NextResponse.json({ error: 'child_required' }, { status: 400 });
    }

    const db = supabaseAdmin();

    const { data: link, error: linkError } = await db
      .from('student_guardians')
      .select('student_id')
      .eq('parent_id', profile.id)
      .eq('student_id', childId)
      .maybeSingle();
    if (linkError) throw linkError;
    if (!link) {
      return NextResponse.json({ error: 'child_not_linked' }, { status: 403 });
    }

    const { data: child, error: childError } = await db
      .from('profiles')
      .select('id, full_name, class_name')
      .eq('id', childId)
      .maybeSingle();
    if (childError) throw childError;
    if (!child) {
      return NextResponse.json({ error: 'child_not_found' }, { status: 404 });
    }

    if (!child.class_name) {
      return NextResponse.json({ error: 'no_class_teacher' }, { status: 400 });
    }

    const { data: klass, error: classError } = await db
      .from('classes')
      .select('teacher_id')
      .eq('name', child.class_name)
      .limit(1)
      .maybeSingle();
    if (classError) throw classError;

    const teacherId = klass?.teacher_id || null;
    if (!teacherId) {
      return NextResponse.json({ error: 'no_class_teacher' }, { status: 400 });
    }

    const { data: teacher, error: teacherError } = await db
      .from('profiles')
      .select('id, full_name, role')
      .eq('id', teacherId)
      .maybeSingle();
    if (teacherError) throw teacherError;
    if (!teacher) {
      return NextResponse.json({ error: 'no_class_teacher' }, { status: 400 });
    }

    const { data: inserted, error: insertError } = await db
      .from('messages')
      .insert({
        sender_id: profile.id,
        recipient_id: teacherId,
        body: text,
      })
      .select('id, sender_id, recipient_id, body, read_at, created_at')
      .single();
    if (insertError) throw insertError;

    return NextResponse.json(
      {
        message: {
          id: inserted.id,
          senderId: inserted.sender_id,
          recipientId: inserted.recipient_id,
          senderName: profile.full_name || null,
          recipientName: teacher.full_name || null,
          otherName: teacher.full_name || null,
          direction: 'sent',
          body: inserted.body,
          readAt: inserted.read_at,
          createdAt: inserted.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/messages', err);
    return NextResponse.json({ error: 'message_failed' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const db = supabaseAdmin();
    const now = new Date().toISOString();

    let query = db
      .from('messages')
      .update({ read_at: now })
      .eq('recipient_id', profile.id)
      .is('read_at', null);

    if (body.id) {
      query = query.eq('id', String(body.id));
    } else if (!body.all) {
      return NextResponse.json({ error: 'message_id_required' }, { status: 400 });
    }

    const { data, error } = await query.select('id, read_at');
    if (error) throw error;
    return NextResponse.json({ updated: data || [] });
  } catch (err) {
    console.error('PATCH /api/messages', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
