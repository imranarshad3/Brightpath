import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../../lib/auth';
import { supabaseAdmin } from '../../../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { role } = profile;
    if (!['admin', 'principal'].includes(role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { status, remarks } = body;

    if (!status || !['New', 'Contacted', 'Enrolled', 'Declined'].includes(status)) {
      return NextResponse.json({ error: 'invalid_status' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('admissions')
      .update({
        status,
        remarks: remarks || null,
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ admission: data });
  } catch (err) {
    console.error('PATCH /api/admissions/[id]', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { id } = await params;
    const db = supabaseAdmin();
    const { data, error } = await db.from('admissions').select('*').eq('id', id).single();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json({ admission: data });
  } catch (err) {
    console.error('GET /api/admissions/[id]', err);
    return NextResponse.json({ error: 'admission_unavailable' }, { status: 500 });
  }
}
