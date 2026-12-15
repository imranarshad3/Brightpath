import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { supabaseAdmin } from './supabase/admin';

const ROLES = new Set(['student', 'parent', 'teacher', 'admin', 'principal', 'accountant']);
const SECTIONS = new Set(['primary', 'middle', 'secondary']);

export function friendlyName(clerkUser, email) {
  const full = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ').trim();
  if (full) return full;
  if (clerkUser?.username) return clerkUser.username;
  if (email) {
    const local = email
      .split('@')[0]
      .split('+')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\d+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (local) {
      return local.replace(/\b[a-z]/g, (c) => c.toUpperCase());
    }
  }
  return 'BrightPath User';
}

/**
 * Returns the Supabase profile row for the signed-in Clerk user, creating it on
 * first sight. Returns null when nobody is signed in.
 *
 * No demo data is ever seeded into the production database. A newly created
 * student profile starts with empty results, attendance, and fees — real data
 * comes from authorized school operations only.
 */
export async function getCurrentProfile({ create = true } = {}) {
  const { userId } = await auth();
  if (!userId) return null;

  const db = supabaseAdmin();
  const { data: existing, error } = await db
    .from('profiles')
    .select('*')
    .eq('clerk_user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (existing) return existing;
  if (!create) return null;

  const clerkUser = await currentUser();
  const meta = clerkUser?.publicMetadata || {};
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress || null;
  const fullName = friendlyName(clerkUser, email);

  const role = ROLES.has(meta.role) ? meta.role : 'student';
  const section = SECTIONS.has(meta.section) ? meta.section : 'primary';
  const className = meta.class_name || 'Class 4-A';

  const { data: created, error: insertError } = await db
    .from('profiles')
    .upsert(
      {
        clerk_user_id: userId,
        role,
        full_name: fullName,
        email,
        section,
        class_name: className,
        avatar_url: clerkUser?.imageUrl || null,
      },
      { onConflict: 'clerk_user_id' }
    )
    .select()
    .single();

  if (insertError) throw insertError;

  return created;
}

export function sectionLabel(section) {
  if (!section) return 'Primary';
  return section.charAt(0).toUpperCase() + section.slice(1);
}

export function sectionKey(value) {
  const v = String(value || '').trim().toLowerCase();
  if (!v) return null;
  if (v === 'primary' || v === 'middle' || v === 'secondary') return v;
  if (v === 'pg' || v.includes('play group') || v.includes('class 1') || v.includes('class 2') || v.includes('class 3') || v.includes('class 4')) {
    return 'primary';
  }
  if (v.includes('class 9') || v.includes('class 10') || v.includes('matric')) return 'secondary';
  if (v.includes('class 5') || v.includes('class 6') || v.includes('class 7') || v.includes('class 8')) return 'middle';
  return 'primary';
}
