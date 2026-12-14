import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../../../lib/auth';
import { supabaseAdmin } from '../../../../../../lib/supabase/admin';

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

    // Verify access: student owns the file, or teacher/admin/principal
    const { data: upload, error: uploadError } = await db
      .from('file_uploads')
      .select('*')
      .eq('file_path', filePath)
      .maybeSingle();

    if (uploadError) throw uploadError;
    if (!upload) {
      return NextResponse.json({ error: 'file_not_found' }, { status: 404 });
    }

    const isOwner = upload.student_id === profile.id;
    const { data: requesterProfile } = await db
      .from('profiles')
      .select('role')
      .eq('clerk_user_id', profile.clerk_user_id || profile.id)
      .maybeSingle();
    const isStaff = requesterProfile && ['teacher', 'admin', 'principal'].includes(requesterProfile.role);

    if (!isOwner && !isStaff) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    // Generate signed URL for secure download
    const { data, error } = await db.storage
      .from('homework-submissions')
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (error) throw error;

    return NextResponse.json({ signedUrl: data.signedUrl, fileName: upload.file_name });
  } catch (err) {
    console.error('GET /api/files/download', err);
    return NextResponse.json({ error: 'download_failed' }, { status: 500 });
  }
}
