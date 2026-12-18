import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionKey } from '@/lib/auth';
import { canCreateRole, canManageProfiles } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageProfiles(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const role = String(body.role || 'student');
    const name = String(body.name || '').trim();

    if (!name) {
      return NextResponse.json({ error: 'name_required' }, { status: 400 });
    }
    if (!canCreateRole(role)) {
      return NextResponse.json({ error: 'invalid_role' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const id = crypto.randomUUID();

    const insert = {
      clerk_user_id: `manual:${role}:${id}`,
      role,
      full_name: name,
      email: body.email ? String(body.email).trim() : null,
      phone: body.phone ? String(body.phone).trim() : null,
      section: null,
      class_name: null,
    };

    if (role === 'student') {
      insert.section = sectionKey(body.section);
      insert.class_name = String(body.className || '').trim() || null;
    }

    const { data, error } = await db.from('profiles').insert(insert).select().single();
    if (error) throw error;

    // Link a named guardian if the office typed one in.
    let guardian = null;
    if (role === 'student' && body.guardianEmail) {
      const { data: parent } = await db
        .from('profiles')
        .select('id, full_name, role')
        .eq('role', 'parent')
        .ilike('email', String(body.guardianEmail).trim())
        .maybeSingle();
      if (parent) {
        await db.from('student_guardians').upsert(
          { parent_id: parent.id, student_id: data.id, relation: 'Guardian' },
          { onConflict: 'parent_id,student_id' },
        );
        guardian = parent.full_name;
      }
    }

    await logAudit({
      profile,
      action: 'profile.created',
      entityType: 'profile',
      entityId: data.id,
      summary: `Created ${role} profile for ${name}`,
      metadata: { role, section: insert.section, className: insert.class_name },
      request,
    });

    return NextResponse.json({ profile: data, guardian }, { status: 201 });
  } catch (err) {
    console.error('POST /api/profiles', err);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
}
