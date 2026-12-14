import { NextResponse } from 'next/server';
import { supabaseAdmin } from '../../../lib/supabase/admin';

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
