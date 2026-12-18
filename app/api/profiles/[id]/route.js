import { NextResponse } from 'next/server';
import { getCurrentProfile, sectionKey } from '@/lib/auth';
import { canManageProfiles } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

async function adminOnly() {
  const profile = await getCurrentProfile();
  if (!profile) return { error: NextResponse.json({ error: 'unauthenticated' }, { status: 401 }) };
  if (!canManageProfiles(profile.role)) return { error: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  return { profile };
}

export async function PATCH(request, { params }) {
  try {
    const guard = await adminOnly();
    if (guard.error) return guard.error;

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const patch = {};

    if (body.name !== undefined) patch.full_name = String(body.name).trim();
    if (body.email !== undefined) patch.email = String(body.email).trim() || null;
    if (body.phone !== undefined) patch.phone = String(body.phone).trim() || null;
    if (body.className !== undefined) patch.class_name = String(body.className).trim() || null;
    if (body.section !== undefined) patch.section = sectionKey(body.section);
    patch.updated_at = new Date().toISOString();

    if (!Object.keys(patch).length) {
      return NextResponse.json({ error: 'nothing_to_update' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin()
      .from('profiles')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    await logAudit({
      profile: guard.profile,
      action: 'profile.updated',
      entityType: 'profile',
      entityId: id,
      summary: `Updated profile ${data.full_name || id}`,
      metadata: { fields: Object.keys(patch).filter((k) => k !== 'updated_at') },
      request,
    });
    return NextResponse.json({ profile: data });
  } catch (err) {
    console.error('PATCH /api/profiles/[id]', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const guard = await adminOnly();
    if (guard.error) return guard.error;

    const { id } = await params;
    if (id === guard.profile.id) {
      return NextResponse.json({ error: 'cannot_delete_self' }, { status: 400 });
    }

    const { error } = await supabaseAdmin().from('profiles').delete().eq('id', id);
    if (error) throw error;
    await logAudit({
      profile: guard.profile,
      action: 'profile.deleted',
      entityType: 'profile',
      entityId: id,
      summary: `Deleted profile ${id}`,
      request,
    });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/profiles/[id]', err);
    return NextResponse.json({ error: 'delete_failed' }, { status: 500 });
  }
}
