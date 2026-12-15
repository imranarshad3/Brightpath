import { describe, expect, it } from 'vitest';
import {
  canCreateRole,
  canManageProfiles,
  canMarkAttendance,
  canPublishNotices,
  canSettleInvoice,
} from '@/lib/permissions';

const student = { id: 's1', role: 'student' };
const otherStudent = { id: 's2', role: 'student' };
const parent = { id: 'p1', role: 'parent' };
const teacher = { id: 't1', role: 'teacher' };
const accountant = { id: 'a1', role: 'accountant' };
const admin = { id: 'ad1', role: 'admin' };
const fee = { id: 'f1', student_id: 's1' };

describe('invoice settlement permissions', () => {
  it('lets a student pay their own invoice only', () => {
    expect(canSettleInvoice({ profile: student, fee })).toBe(true);
    expect(canSettleInvoice({ profile: otherStudent, fee })).toBe(false);
  });

  it('lets a guardian pay a linked child invoice', () => {
    expect(canSettleInvoice({ profile: parent, fee, guardianLinked: true })).toBe(true);
    expect(canSettleInvoice({ profile: parent, fee, guardianLinked: false })).toBe(false);
  });

  it('lets finance staff settle any invoice', () => {
    for (const profile of [admin, accountant]) {
      expect(canSettleInvoice({ profile, fee })).toBe(true);
    }
    expect(canSettleInvoice({ profile: teacher, fee })).toBe(false);
  });

  it('rejects anonymous or missing invoices', () => {
    expect(canSettleInvoice({ profile: null, fee })).toBe(false);
    expect(canSettleInvoice({ profile: admin, fee: null })).toBe(false);
  });
});

describe('role gates', () => {
  it('only admin manages profiles', () => {
    expect(canManageProfiles('admin')).toBe(true);
    for (const role of ['principal', 'accountant', 'teacher', 'parent', 'student']) {
      expect(canManageProfiles(role)).toBe(false);
    }
  });

  it('admin and principal publish notices', () => {
    expect(canPublishNotices('admin')).toBe(true);
    expect(canPublishNotices('principal')).toBe(true);
    expect(canPublishNotices('teacher')).toBe(false);
    expect(canPublishNotices('parent')).toBe(false);
  });

  it('rejects privileged roles at creation', () => {
    expect(canCreateRole('student')).toBe(true);
    expect(canCreateRole('teacher')).toBe(true);
    expect(canCreateRole('admin')).toBe(false);
    expect(canCreateRole('principal')).toBe(false);
  });

  it('teachers, admins and principals mark attendance', () => {
    expect(canMarkAttendance('teacher')).toBe(true);
    expect(canMarkAttendance('admin')).toBe(true);
    expect(canMarkAttendance('principal')).toBe(true);
    expect(canMarkAttendance('student')).toBe(false);
    expect(canMarkAttendance('parent')).toBe(false);
  });
});
