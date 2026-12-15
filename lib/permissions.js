/**
 * Single source of truth for role gates used by API routes and tests.
 * Pure functions only: no Clerk, no Supabase, no env.
 */

export const FINANCE_ROLES = new Set(['admin', 'principal', 'accountant']);

export const NOTICE_PUBLISHERS = new Set(['admin', 'principal']);

export const PROFILE_MANAGERS = new Set(['admin']);

export const CREATABLE_ROLES = new Set(['student', 'teacher', 'parent', 'accountant']);

export function canSettleInvoice({ profile, fee, guardianLinked = false }) {
  if (!profile || !fee) return false;
  if (FINANCE_ROLES.has(profile.role)) return true;
  if (fee.student_id === profile.id) return true;
  return profile.role === 'parent' && guardianLinked;
}

export function canPublishNotices(role) {
  return NOTICE_PUBLISHERS.has(role);
}

export function canManageProfiles(role) {
  return PROFILE_MANAGERS.has(role);
}

export function canCreateRole(role) {
  return CREATABLE_ROLES.has(role);
}

export function canMarkAttendance(role) {
  return role === 'teacher' || role === 'admin' || role === 'principal';
}
