import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canPublishNotices } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from('notices')
      .select('id, title, title_ur, body, body_ur, category, pinned, published_at')
      .order('pinned', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    return NextResponse.json({ notices: data || [] });
  } catch (err) {
    console.error('GET /api/notices', err);
    return NextResponse.json({ error: 'notices_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canPublishNotices(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const title = String(body.title || '').trim();
    const titleUr = String(body.titleUr || '').trim();
    const bodyEn = String(body.body || '').trim();

    if (!title || !bodyEn) {
      return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin()
      .from('notices')
      .insert({
        title,
        title_ur: titleUr || null,
        body: bodyEn,
        body_ur: body.bodyUr || null,
        category: String(body.category || 'General').toLowerCase(),
        pinned: Boolean(body.pinned),
      })
      .select()
      .single();

    if (error) throw error;
    await logAudit({
      profile,
      action: 'notice.published',
      entityType: 'notice',
      entityId: data.id,
      summary: `Published notice: ${title}`,
      metadata: { category: data.category, pinned: Boolean(data.pinned) },
      request,
    });
    return NextResponse.json({ notice: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/notices', err);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
}
