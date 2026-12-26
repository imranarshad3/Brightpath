import { matchesHomeworkAudience } from '@/lib/homework-audience';
import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';
import { validateUploadFile } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

const STAFF_ROLES = new Set(['teacher', 'admin', 'principal']);

async function loadHomework(db, id) {
  const { data, error } = await db
    .from('homework')
    .select('id, section, class_name, subject, title, created_by, teacher_id')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

function shapeAttachment(row) {
  return {
    id: row.id,
    homeworkId: row.homework_id,
    fileName: row.file_name,
    filePath: row.file_path,
    fileSize: row.file_size,
    mimeType: row.mime_type,
    createdAt: row.created_at,
    downloadUrl: `/api/homework/attachments/download?path=${encodeURIComponent(row.file_path)}`,
  };
}

export async function GET(_request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    const { id } = await params;
    const db = supabaseAdmin();
    const homework = await loadHomework(db, id);
    if (!homework) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    if (profile.role === 'student' && !matchesHomeworkAudience(homework, profile)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { data, error } = await db
      .from('homework_attachments')
      .select('*')
      .eq('homework_id', id)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ attachments: (data || []).map(shapeAttachment) });
  } catch (err) {
    console.error('GET /api/homework/[id]/attachments', err);
    return NextResponse.json({ error: 'attachments_unavailable' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { id } = await params;
    const db = supabaseAdmin();
    const homework = await loadHomework(db, id);
    if (!homework) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    const ownedByTeacher = homework.teacher_id === profile.id || homework.created_by === profile.id;
    const hasOwner = Boolean(homework.teacher_id || homework.created_by);
    if (profile.role === 'teacher' && hasOwner && !ownedByTeacher) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: 'invalid_form_data' }, { status: 400 });
    }
    const file = formData.get('file');
    const checked = validateUploadFile(file);
    if (!checked.ok) {
      return NextResponse.json({ error: checked.error }, { status: 400 });
    }

    const storagePath = `homework-attachments/${profile.id}/${id}/${Date.now()}.${checked.ext}`;
    const { error: uploadError } = await db.storage.from('homework-attachments').upload(storagePath, file);
    if (uploadError) throw uploadError;

    const { data, error } = await db
      .from('homework_attachments')
      .insert({
        homework_id: id,
        uploaded_by: profile.id,
        file_name: checked.fileName,
        file_path: storagePath,
        file_size: checked.fileSize,
        mime_type: checked.mimeType,
      })
      .select()
      .single();
    if (error) throw error;

    await logAudit({
      profile,
      action: 'homework.attachment_uploaded',
      entityType: 'homework',
      entityId: id,
      summary: `Uploaded attachment ${checked.fileName} to homework ${homework.subject}`,
      metadata: { fileName: checked.fileName, fileSize: checked.fileSize },
      request,
    });

    return NextResponse.json({ attachment: shapeAttachment(data) }, { status: 201 });
  } catch (err) {
    console.error('POST /api/homework/[id]/attachments', err);
    return NextResponse.json({ error: 'upload_failed' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!STAFF_ROLES.has(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const attachmentId = String(searchParams.get('attachmentId') || '').trim();
    if (!attachmentId) {
      return NextResponse.json({ error: 'attachment_required' }, { status: 400 });
    }
    const db = supabaseAdmin();
    const homework = await loadHomework(db, id);
    if (!homework) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }
    const ownedByTeacher = homework.teacher_id === profile.id || homework.created_by === profile.id;
    const hasOwner = Boolean(homework.teacher_id || homework.created_by);
    if (profile.role === 'teacher' && hasOwner && !ownedByTeacher) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { data: row, error: readError } = await db
      .from('homework_attachments')
      .select('*')
      .eq('id', attachmentId)
      .eq('homework_id', id)
      .maybeSingle();
    if (readError) throw readError;
    if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const { error: deleteError } = await db.from('homework_attachments').delete().eq('id', attachmentId);
    if (deleteError) throw deleteError;
    try {
      await db.storage.from('homework-attachments').remove([row.file_path]);
    } catch {
      // storage cleanup is best-effort
    }
    await logAudit({
      profile,
      action: 'homework.attachment_deleted',
      entityType: 'homework',
      entityId: id,
      metadata: { attachmentId, filePath: row.file_path },
      request,
    });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/homework/[id]/attachments', err);
    return NextResponse.json({ error: 'delete_failed' }, { status: 500 });
  }
}
