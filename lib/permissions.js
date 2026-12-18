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

export const EXAM_MANAGERS = new Set(['admin', 'principal']);

export function canManageExams(role) {
  return EXAM_MANAGERS.has(role);
}

export const ANALYTICS_ROLES = new Set(['admin', 'principal', 'accountant']);
export const AUDIT_ROLES = new Set(['admin', 'principal']);

export function canViewAnalytics(role) {
  return ANALYTICS_ROLES.has(role);
}

export function canViewAuditLogs(role) {
  return AUDIT_ROLES.has(role);
}

/** Roles allowed to use each bulk CSV resource. */
export const BULK_ACCESS = {
  students: { export: ['admin'], import: ['admin'] },
  staff: { export: ['admin', 'principal'], import: ['admin'] },
  fees: { export: ['admin', 'principal', 'accountant'], import: ['admin', 'accountant'] },
  attendance: { export: ['admin', 'principal', 'accountant', 'teacher'], import: ['admin', 'principal', 'teacher'] },
  results: { export: ['admin', 'principal', 'accountant', 'teacher'], import: ['admin', 'principal', 'teacher'] },
};

export function canBulkOperation({ role, type, mode = 'export' }) {
  const access = BULK_ACCESS[type];
  if (!access) return false;
  if (mode === 'import') return access.import.includes(role);
  return access.export.includes(role);
}

export function canUseMessaging(role) {
  return role === 'parent' || role === 'teacher';
}
