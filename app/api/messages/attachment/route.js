import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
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
    const { data: message, error } = await db
      .from('messages')
      .select('id, sender_id, recipient_id, attachment_path, attachment_name')
      .eq('attachment_path', filePath)
      .maybeSingle();
    if (error) throw error;
    if (!message) {
      return NextResponse.json({ error: 'file_not_found' }, { status: 404 });
    }

    const isParticipant = message.sender_id === profile.id || message.recipient_id === profile.id;
    const isLeadership = profile.role === 'admin' || profile.role === 'principal';
    if (!isParticipant && !isLeadership) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { data, error: signError } = await db.storage
      .from('message-attachments')
      .createSignedUrl(filePath, 3600);
    if (signError) throw signError;

    return NextResponse.json({
      signedUrl: data.signedUrl,
      fileName: message.attachment_name || 'Attachment',
    });
  } catch (err) {
    console.error('GET /api/messages/attachment', err);
    return NextResponse.json({ error: 'download_failed' }, { status: 500 });
  }
}
