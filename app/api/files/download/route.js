import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionLabel } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

async function canViewAttachment(db, profile, attachment, homework) {
  if (!homework) return false;
  if (profile.role === 'admin' || profile.role === 'principal') return true;

  if (profile.role === 'student') {
    return homework.section === sectionLabel(profile.section);
  }

  if (profile.role === 'teacher') {
    if (attachment.uploaded_by === profile.id || homework.teacher_id === profile.id) return true;
    const { data: classes, error } = await db
      .from('classes')
      .select('name')
      .eq('teacher_id', profile.id)
      .eq('name', homework.class_name)
      .limit(1);
    if (error) throw error;
    return (classes || []).length > 0;
  }

  if (profile.role === 'parent') {
    const { data: links, error: linkError } = await db
      .from('student_guardians')
      .select('student_id')
      .eq('parent_id', profile.id);
    if (linkError) throw linkError;
    const childIds = (links || []).map((l) => l.student_id).filter(Boolean);
    if (!childIds.length) return false;
    const { data: children, error: childError } = await db
      .from('profiles')
      .select('id, class_name, section')
      .in('id', childIds);
    if (childError) throw childError;
    return (children || []).some(
      (child) =>
        sectionLabel(child.section) === homework.section &&
        (!homework.class_name || child.class_name === homework.class_name)
    );
  }

  return false;
}

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get('path');

    if (!filePath) {
      return NextResponse.json({ error: 'path_required' }, { status: 400 });
    }

    const db = supabaseAdmin();

    const { data: upload, error: uploadError } = await db
      .from('file_uploads')
      .select('*')
      .eq('file_path', filePath)
      .maybeSingle();

    if (uploadError) throw uploadError;

    if (upload) {
      const isOwner = upload.student_id === profile.id;
      const isStaff = ['teacher', 'admin', 'principal'].includes(profile.role);

      if (!isOwner && !isStaff) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }

      const { data, error } = await db.storage
        .from('homework-submissions')
        .createSignedUrl(filePath, 3600);

      if (error) throw error;

      return NextResponse.json({ signedUrl: data.signedUrl, fileName: upload.file_name });
    }

    const { data: attachment, error: attachmentError } = await db
      .from('homework_attachments')
      .select('*')
      .eq('file_path', filePath)
      .maybeSingle();
    if (attachmentError) throw attachmentError;

    if (attachment) {
      const { data: homework, error: homeworkError } = await db
        .from('homework')
        .select('id, section, class_name, teacher_id')
        .eq('id', attachment.homework_id)
        .maybeSingle();
      if (homeworkError) throw homeworkError;

      const allowed = await canViewAttachment(db, profile, attachment, homework);
      if (!allowed) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }

      const { data, error } = await db.storage
        .from('homework-attachments')
        .createSignedUrl(filePath, 3600);
      if (error) throw error;

      return NextResponse.json({
        signedUrl: data.signedUrl,
        fileName: attachment.file_name,
      });
    }

    return NextResponse.json({ error: 'file_not_found' }, { status: 404 });
  } catch (err) {
    console.error('GET /api/files/download', err);
    return NextResponse.json({ error: 'download_failed' }, { status: 500 });
  }
}
