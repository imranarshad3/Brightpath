import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { supabaseAdmin } from './supabase/admin';

const ROLES = new Set(['student', 'parent', 'teacher', 'admin', 'principal', 'accountant']);
const SECTIONS = new Set(['primary', 'middle', 'secondary']);

const DEMO_RESULTS = [
  { subject: 'Mathematics', exam: 'Mid Term', term: 'Term 1', marks: 92, total: 100, grade: 'A+' },
  { subject: 'Science', exam: 'Mid Term', term: 'Term 1', marks: 88, total: 100, grade: 'A' },
  { subject: 'English', exam: 'Mid Term', term: 'Term 1', marks: 85, total: 100, grade: 'A' },
  { subject: 'Urdu', exam: 'Mid Term', term: 'Term 1', marks: 90, total: 100, grade: 'A+' },
  { subject: 'Computer', exam: 'Mid Term', term: 'Term 1', marks: 95, total: 100, grade: 'A+' },
];

function dayOffset(offset) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d.toISOString().slice(0, 10);
}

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

export function demoAttendance() {
  const rows = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const weekday = d.getDay();
    if (weekday === 0 || weekday === 6) continue;
    let status = 'Present';
    if (i % 13 === 6) status = 'Late';
    if (i === 17) status = 'Leave';
    rows.push({ date: dayOffset(i), status });
  }
  return rows;
}

async function seedStudentDemo(db, studentId) {
  // Upserts with ignoreDuplicates keep this safe when several API calls
  // bootstrap the same brand-new profile at the same moment.
  await db
    .from('results')
    .upsert(
      DEMO_RESULTS.map((r) => ({ ...r, student_id: studentId })),
      { onConflict: 'student_id,subject,exam', ignoreDuplicates: true }
    )
    .then(({ error }) => error && console.warn('results seed', error.message));

  await db
    .from('attendance')
    .upsert(
      demoAttendance().map((a) => ({ ...a, student_id: studentId })),
      { onConflict: 'student_id,date', ignoreDuplicates: true }
    )
    .then(({ error }) => error && console.warn('attendance seed', error.message));

  await db
    .from('fees')
    .upsert(
      [
        {
          student_id: studentId,
          invoice_no: 'INV-2026-01',
          amount: 12500,
          due_date: dayOffset(30),
          status: 'Paid',
          paid_at: new Date().toISOString(),
        },
        {
          student_id: studentId,
          invoice_no: 'INV-2026-02',
          amount: 12500,
          due_date: dayOffset(-10),
          status: 'Pending',
        },
      ],
      { onConflict: 'student_id,invoice_no', ignoreDuplicates: true }
    )
    .then(({ error }) => error && console.warn('fees seed', error.message));
}

/**
 * Returns the Supabase profile row for the signed-in Clerk user, creating it on
 * first sight. Returns null when nobody is signed in.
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

  if (role === 'student' && process.env.SEED_DEMO_ON_SIGNUP !== 'false') {
    await seedStudentDemo(db, created.id);
  }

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
