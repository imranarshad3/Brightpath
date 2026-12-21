import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionLabel } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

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
    const { data: attachment, error } = await db
      .from('homework_attachments')
      .select('*')
      .eq('file_path', filePath)
      .maybeSingle();
    if (error) throw error;
    if (!attachment) {
      return NextResponse.json({ error: 'file_not_found' }, { status: 404 });
    }
    const { data: homework } = await db
      .from('homework')
      .select('id, section, class_name, created_by, teacher_id')
      .eq('id', attachment.homework_id)
      .maybeSingle();

    if (profile.role === 'student' && homework) {
      const sectionOk = homework.section === 'All' || homework.section === sectionLabel(profile.section);
      const classOk = !homework.class_name || !profile.class_name || homework.class_name === profile.class_name;
      if (!sectionOk || !classOk) {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
    }
    if (profile.role === 'parent') {
      const { data: links } = await db
        .from('student_guardians')
        .select('student_id')
        .eq('parent_id', profile.id);
      const ids = (links || []).map((l) => l.student_id);
      if (!ids.length) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      const { data: children } = await db
        .from('profiles')
        .select('section, class_name')
        .in('id', ids);
      const allowed = (children || []).some(
        (c) =>
          !homework ||
          ((homework.section === 'All' || sectionLabel(c.section) === homework.section) &&
            (!homework.class_name || !c.class_name || homework.class_name === c.class_name))
      );
      if (!allowed) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    if (profile.role === 'teacher' && homework) {
      if (homework.created_by === profile.id || homework.teacher_id === profile.id) {
        // Owning teacher may download attachments from their own assignment.
      } else if (homework.class_name) {
        const { data: klass } = await db
          .from('classes')
          .select('id')
          .eq('teacher_id', profile.id)
          .eq('name', homework.class_name)
          .maybeSingle();
        if (!klass) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      } else {
        return NextResponse.json({ error: 'forbidden' }, { status: 403 });
      }
    }

    const { data, error: signError } = await db.storage
      .from('homework-attachments')
      .createSignedUrl(filePath, 3600);
    if (signError) throw signError;
    return NextResponse.json({ signedUrl: data.signedUrl, fileName: attachment.file_name });
  } catch (err) {
    console.error('GET /api/homework/attachments/download', err);
    return NextResponse.json({ error: 'download_failed' }, { status: 500 });
  }
}
