import { matchesHomeworkAudience } from '@/lib/homework-audience';
import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const MIME_TO_EXT = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'text/plain': 'txt',
};

export async function POST(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { id } = await params;

    const db = supabaseAdmin();
    const { data: homework, error: hwError } = await db
      .from('homework')
      .select('id, section, class_name')
      .eq('id', id)
      .maybeSingle();

    if (hwError) throw hwError;
    if (!homework) {
      return NextResponse.json({ error: 'not_found' }, { status: 404 });
    }

    if (profile.role === 'student' && !matchesHomeworkAudience(homework, profile)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: 'invalid_form_data' }, { status: 400 });
    }

    const file = formData.get('file');

    let filePath = null;
    let fileName = null;
    let fileSize = 0;
    let mimeType = null;

    if (file && typeof file === 'object' && typeof file.size === 'number' && typeof file.name === 'string') {
      fileName = file.name.replace(/[/\\]/g, '_');
      fileSize = file.size;
      mimeType = file.type;

      if (fileSize > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'file_too_large' }, { status: 400 });
      }

      const safeExt = MIME_TO_EXT[mimeType];
      if (!safeExt) {
        return NextResponse.json({ error: 'invalid_file_type' }, { status: 400 });
      }

      const storagePath = `homework-submissions/${profile.id}/${id}/${Date.now()}.${safeExt}`;

      const { error: uploadError } = await db.storage
        .from('homework-submissions')
        .upload(storagePath, file);

      if (uploadError) throw uploadError;
      filePath = storagePath;
    }

    const { data, error } = await db
      .from('homework_submissions')
      .upsert(
        {
          homework_id: id,
          student_id: profile.id,
          status: 'Submitted',
          stars: 20,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'homework_id,student_id' }
      )
      .select()
      .single();

    if (error) throw error;

    if (filePath) {
      const { error: fileRowError } = await db.from('file_uploads').insert({
        student_id: profile.id,
        homework_id: id,
        file_name: fileName,
        file_path: filePath,
        file_size: fileSize,
        mime_type: mimeType,
      });
      if (fileRowError) {
        console.warn('file_uploads insert warning:', fileRowError.message);
      }
    }

    await db.from('notifications').insert({
      user_id: profile.id,
      title: 'Homework Submitted',
      title_ur: 'ہوم ورک جمع کرا دیا گیا',
      body: 'Your homework submission has been recorded.',
      body_ur: 'آپ کا ہوم ورک جمع کرا دیا گیا ہے۔',
      type: 'success',
      related_id: String(id),
    });

    await logAudit({
      profile,
      action: 'homework.submitted',
      entityType: 'homework',
      entityId: id,
      summary: `Homework ${id} submitted${filePath ? ' with attachment' : ''}`,
      metadata: { fileUploaded: Boolean(filePath), fileName: fileName || null },
      request,
    });

    return NextResponse.json({ submission: data, fileUploaded: !!filePath }, { status: 201 });
  } catch (err) {
    console.error('POST /api/homework/[id]/submit', err);
    return NextResponse.json({ error: 'submission_failed' }, { status: 500 });
  }
}
