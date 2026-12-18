import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { createNotification } from '@/lib/notifications';
import { logAudit } from '@/lib/audit';
import { canUseMessaging } from '@/lib/permissions';
import {
  MAX_ATTACHMENT_BYTES,
  MAX_MESSAGE_BODY,
  MAX_MESSAGE_SUBJECT,
  MESSAGE_MIME_TO_EXT,
  getMessagingOverview,
  shapeMessageRow,
  threadKeyFor,
} from '@/lib/messages';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { messages, threads } = await getMessagingOverview(profile);
    return NextResponse.json({ messages, threads });
  } catch (err) {
    console.error('GET /api/messages', err);
    return NextResponse.json({ error: 'messages_unavailable' }, { status: 500 });
  }
}

async function readPayload(request) {
  const contentType = String(request.headers?.get?.('content-type') || '');
  if (contentType.includes('multipart/form-data') && typeof request.formData === 'function') {
    const form = await request.formData();
    return {
      fields: {
        body: form.get('body') ?? form.get('message') ?? '',
        childId: form.get('childId') ?? '',
        recipientId: form.get('recipientId') ?? '',
        studentId: form.get('studentId') ?? form.get('student_id') ?? '',
        subject: form.get('subject') ?? '',
      },
      file: form.get('file') || form.get('attachment') || null,
    };
  }
  const body = await request.json().catch(() => ({}));
  return {
    fields: {
      body: body.body ?? '',
      childId: body.childId ?? '',
      recipientId: body.recipientId ?? '',
      studentId: body.studentId ?? body.student_id ?? '',
      subject: body.subject ?? '',
    },
    file: null,
  };
}

async function resolveRecipientForParent(db, profile, childId) {
  const { data: link, error: linkError } = await db
    .from('student_guardians')
    .select('student_id')
    .eq('parent_id', profile.id)
    .eq('student_id', childId)
    .maybeSingle();
  if (linkError) throw linkError;
  if (!link) return { error: 'child_not_linked', status: 403 };

  const { data: child, error: childError } = await db
    .from('profiles')
    .select('id, full_name, class_name, section')
    .eq('id', childId)
    .maybeSingle();
  if (childError) throw childError;
  if (!child) return { error: 'child_not_found', status: 404 };
  if (!child.class_name) return { error: 'no_class_teacher', status: 400 };

  const { data: klass, error: classError } = await db
    .from('classes')
    .select('teacher_id')
    .eq('name', child.class_name)
    .limit(1)
    .maybeSingle();
  if (classError) throw classError;

  const teacherId = klass?.teacher_id || null;
  if (!teacherId) return { error: 'no_class_teacher', status: 400 };

  const { data: teacher, error: teacherError } = await db
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', teacherId)
    .maybeSingle();
  if (teacherError) throw teacherError;
  if (!teacher) return { error: 'no_class_teacher', status: 400 };

  return { recipient: teacher, studentId: child.id, studentName: child.full_name };
}

async function resolveRecipientForTeacher(db, profile, recipientId, studentIdRaw) {
  if (!recipientId) return { error: 'recipient_required', status: 400 };
  const { data: recipient, error: recipientError } = await db
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', recipientId)
    .maybeSingle();
  if (recipientError) throw recipientError;
  if (!recipient) return { error: 'recipient_not_found', status: 404 };
  if (recipient.role !== 'parent') return { error: 'recipient_not_parent', status: 400 };

  const { data: links, error: linkError } = await db
    .from('student_guardians')
    .select('student_id')
    .eq('parent_id', recipientId);
  if (linkError) throw linkError;
  const childIds = (links || []).map((l) => l.student_id).filter(Boolean);

  const { data: ownedClasses, error: ownedError } = await db
    .from('classes')
    .select('name')
    .eq('teacher_id', profile.id);
  if (ownedError) throw ownedError;
  const ownedNames = new Set((ownedClasses || []).map((c) => c.name));

  let sharedStudent = null;
  if (childIds.length) {
    const { data: children, error: childrenError } = await db
      .from('profiles')
      .select('id, full_name, class_name')
      .in('id', childIds);
    if (childrenError) throw childrenError;
    const matching = (children || []).filter((c) => ownedNames.has(c.class_name));
    if (studentIdRaw) {
      sharedStudent = matching.find((c) => c.id === String(studentIdRaw)) || null;
    } else {
      sharedStudent = matching[0] || null;
    }
  }

  if (!sharedStudent) {
    // Existing conversation between these two may continue even if class
    // assignment changed; otherwise the teacher cannot message this parent.
    const { data: existing } = await db
      .from('messages')
      .select('id, student_id')
      .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
      .limit(200);
    const prior = (existing || []).find(
      (m) =>
        (m.sender_id === profile.id && m.recipient_id === recipientId) ||
        (m.sender_id === recipientId && m.recipient_id === profile.id)
    );
    if (!prior) return { error: 'parent_not_linked', status: 403 };
    return {
      recipient,
      studentId: studentIdRaw ? String(studentIdRaw) : prior.student_id || null,
      studentName: null,
    };
  }

  return { recipient, studentId: sharedStudent.id, studentName: sharedStudent.full_name };
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canUseMessaging(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    let payload;
    try {
      payload = await readPayload(request);
    } catch {
      return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
    }
    const fields = payload.fields || {};
    const text = String(fields.body || '').trim();
    const subject = String(fields.subject || '').trim().slice(0, MAX_MESSAGE_SUBJECT) || null;
    const file = payload.file;

    const hasFile =
      file && typeof file === 'object' && typeof file.size === 'number' && typeof file.name === 'string' && file.size > 0;

    if ((!text && !hasFile) || text.length > MAX_MESSAGE_BODY) {
      return NextResponse.json({ error: 'invalid_message' }, { status: 400 });
    }

    let attachment = null;
    if (hasFile) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        return NextResponse.json({ error: 'file_too_large' }, { status: 400 });
      }
      const safeExt = MESSAGE_MIME_TO_EXT[file.type];
      if (!safeExt) {
        return NextResponse.json({ error: 'invalid_file_type' }, { status: 400 });
      }
      attachment = {
        name: String(file.name).replace(/[/\\]/g, '_'),
        size: file.size,
        mime: file.type,
        ext: safeExt,
      };
    }

    const db = supabaseAdmin();
    const resolved =
      profile.role === 'parent'
        ? await resolveRecipientForParent(db, profile, String(fields.childId || '').trim())
        : await resolveRecipientForTeacher(
            db,
            profile,
            String(fields.recipientId || '').trim(),
            String(fields.studentId || '').trim()
          );

    if (resolved.error) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status || 400 });
    }
    const { recipient, studentId } = resolved;

    let attachmentPath = null;
    if (attachment) {
      attachmentPath = `message-attachments/${profile.id}/${Date.now()}.${attachment.ext}`;
      const { error: uploadError } = await db.storage.from('message-attachments').upload(attachmentPath, file);
      if (uploadError) throw uploadError;
    }

    const insert = {
      sender_id: profile.id,
      recipient_id: recipient.id,
      body: text,
      subject,
      student_id: studentId || null,
      attachment_path: attachmentPath,
      attachment_name: attachment?.name || null,
      attachment_mime: attachment?.mime || null,
      attachment_size: attachment?.size || null,
    };

    const { data: inserted, error: insertError } = await db
      .from('messages')
      .insert(insert)
      .select('*')
      .single();
    if (insertError) throw insertError;

    try {
      await createNotification({
        userId: recipient.id,
        title: profile.role === 'parent' ? 'New message from parent' : 'New message from teacher',
        titleUr: profile.role === 'parent' ? 'والدین کا نیا پیغام' : 'استاد کا نیا پیغام',
        body: `${profile.full_name || 'A user'}: ${text ? text.slice(0, 140) : attachment?.name || 'Attachment'}`,
        bodyUr: `${profile.full_name || 'صارف'}: ${text ? text.slice(0, 140) : attachment?.name || 'منسلک فائل'}`,
        type: 'message',
        relatedId: String(inserted.id),
      });
    } catch (err) {
      console.warn('message notification warning:', err?.message || err);
    }

    await logAudit({
      profile,
      action: 'message.sent',
      entityType: 'message',
      entityId: inserted.id,
      summary: `Message sent to ${recipient.full_name || recipient.id}${studentId ? ` regarding student ${studentId}` : ''}`,
      metadata: { recipientId: recipient.id, studentId: studentId || null, hasAttachment: Boolean(attachmentPath) },
      request,
    });

    const people = new Map([
      [profile.id, { id: profile.id, full_name: profile.full_name, role: profile.role }],
      [recipient.id, recipient],
    ]);
    const studentNames = new Map();
    if (resolved.studentName) studentNames.set(studentId, resolved.studentName);
    const shaped = shapeMessageRow(inserted, profile.id, people, studentNames);

    return NextResponse.json(
      {
        message: shaped,
        threadKey: threadKeyFor(profile.id, recipient.id, studentId),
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

    if (body.withProfileId || body.threadWith) {
      query = query.eq('sender_id', String(body.withProfileId || body.threadWith));
      if (body.studentId) query = query.eq('student_id', String(body.studentId));
    } else if (body.id) {
      query = query.eq('id', String(body.id));
    } else if (Array.isArray(body.ids) && body.ids.length) {
      query = query.in('id', body.ids.map(String));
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
