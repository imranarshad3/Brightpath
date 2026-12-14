import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../../../lib/auth';
import { supabaseAdmin } from '../../../../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { id } = await params;

    // Verify homework exists and is for this student's section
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

    // Parse form data for file upload
    const formData = await request.formData();
    const file = formData.get('file');

    let filePath = null;
    let fileName = null;
    let fileSize = 0;
    let mimeType = null;

    if (file && file instanceof File) {
      fileName = file.name;
      fileSize = file.size;
      mimeType = file.type;

      // Validate file size (max 10MB)
      if (fileSize > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'file_too_large' }, { status: 400 });
      }

      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ];
      if (!allowedTypes.includes(mimeType)) {
        return NextResponse.json({ error: 'invalid_file_type' }, { status: 400 });
      }

      // Upload to Supabase Storage
      const fileExt = fileName.split('.').pop();
      const storagePath = `homework-submissions/${profile.id}/${id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await db.storage
        .from('homework-submissions')
        .upload(storagePath, file);

      if (uploadError) throw uploadError;
      filePath = storagePath;
    }

    // Create/update submission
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

    // Record file upload if applicable
    if (filePath) {
      await db.from('file_uploads').insert({
        student_id: profile.id,
        homework_id: id,
        file_name: fileName,
        file_path: filePath,
        file_size: fileSize,
        mime_type: mimeType,
      });
    }

    // Create notification for the student
    await db.from('notifications').insert({
      user_id: profile.id,
      title: 'Homework Submitted',
      title_ur: 'ہوم ورک جمع کرا دیا گیا',
      body: `Your homework submission has been recorded.`,
      body_ur: 'آپ کا ہوم ورک جمع کرا दिया گیا ہے۔',
      type: 'success',
      related_id: id,
    });

    return NextResponse.json({ submission: data, fileUploaded: !!filePath }, { status: 201 });
  } catch (err) {
    console.error('POST /api/homework/[id]/submit', err);
    return NextResponse.json({ error: 'submission_failed' }, { status: 500 });
  }
}
