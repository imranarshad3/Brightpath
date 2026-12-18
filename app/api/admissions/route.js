import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const SECTIONS = new Set(['Primary', 'Middle', 'Secondary']);

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    if (!['admin', 'principal'].includes(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { data, error } = await supabaseAdmin()
      .from('admissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ admissions: data || [] });
  } catch (err) {
    console.error('GET /api/admissions', err);
    return NextResponse.json({ error: 'admissions_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const applicant = String(body.applicant_name || body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const section = SECTIONS.has(body.section) ? body.section : 'Primary';
    const guardian = String(body.guardian_name || '').trim();
    const message = String(body.message || '').trim();

    if (applicant.length < 2) {
      return NextResponse.json({ error: 'name_required' }, { status: 422 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'email_invalid' }, { status: 422 });
    }

    const { data, error } = await supabaseAdmin()
      .from('admissions')
      .insert({
        applicant_name: applicant,
        guardian_name: guardian || null,
        email,
        phone: phone || null,
        section,
        message: message || null,
      })
      .select('id, created_at')
      .single();

    if (error) throw error;
    await logAudit({
      profile: null,
      action: 'admission.submitted',
      entityType: 'admission',
      entityId: data.id,
      summary: `New admission application for ${section}`,
      metadata: { section },
      request,
    });
    return NextResponse.json({ application: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admissions', err);
    return NextResponse.json({ error: 'submission_failed' }, { status: 500 });
  }
}
