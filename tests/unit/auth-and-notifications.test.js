import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockSupabase } from '../helpers/mockSupabase';

const clerkMocks = vi.hoisted(() => ({
  auth: vi.fn(),
  currentUser: vi.fn(),
}));

let mockDb;

vi.mock('@clerk/nextjs/server', () => clerkMocks);
vi.mock('@/lib/supabase/admin', () => ({
  supabaseAdmin: () => mockDb,
}));

import { demoAttendance, friendlyName, getCurrentProfile, sectionLabel } from '@/lib/auth';
import {
  createNotification,
  createNotificationForRole,
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationsRead,
} from '@/lib/notifications';
import { generateFeeReceiptPdf, generateResultCardPdf } from '@/lib/pdf';

describe('lib/auth helpers', () => {
  beforeEach(() => {
    delete process.env.SEED_DEMO_ON_SIGNUP;
    mockDb = createMockSupabase();
  });

  it('formats sectionLabel with fallback to Primary', () => {
    expect(sectionLabel('primary')).toBe('Primary');
    expect(sectionLabel('middle')).toBe('Middle');
    expect(sectionLabel('secondary')).toBe('Secondary');
    expect(sectionLabel(null)).toBe('Primary');
    expect(sectionLabel('')).toBe('Primary');
  });

  it('derives friendlyName cleanly from Clerk user or email', () => {
    expect(friendlyName({ firstName: 'Ali', lastName: 'Raza' }, 'a@b.com')).toBe('Ali Raza');
    expect(friendlyName({ username: 'sara_k' }, 'a@b.com')).toBe('sara_k');
    expect(friendlyName(null, 'john.doe+school99@example.com')).toBe('John Doe');
    expect(friendlyName(null, '12345@example.com')).toBe('BrightPath User');
    expect(friendlyName(null, null)).toBe('BrightPath User');
  });

  it('generates demoAttendance without weekend dates and with valid statuses', () => {
    const rows = demoAttendance();
    expect(rows.length).toBeGreaterThan(15);
    expect(rows.length).toBeLessThanOrEqual(24);
    for (const r of rows) {
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const day = new Date(`${r.date}T12:00:00Z`).getUTCDay();
      expect(day).not.toBe(0);
      expect(day).not.toBe(6);
      expect(['Present', 'Absent', 'Late', 'Leave']).toContain(r.status);
    }
  });

  it('returns null when unauthenticated or when create=false for missing user', async () => {
    clerkMocks.auth.mockResolvedValue({ userId: null });
    expect(await getCurrentProfile()).toBeNull();

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_missing' });
    expect(await getCurrentProfile({ create: false })).toBeNull();
  });

  it('returns existing profile without re-creating or re-seeding', async () => {
    const existing = { id: 'prof-1', clerk_user_id: 'clerk_1', role: 'teacher', section: 'middle' };
    mockDb = createMockSupabase({ profiles: [existing] });
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_1' });

    const profile = await getCurrentProfile();
    expect(profile).toEqual(existing);
    expect(clerkMocks.currentUser).not.toHaveBeenCalled();
  });

  it('creates a new student profile and seeds demo records by default', async () => {
    mockDb = createMockSupabase({ profiles: [], results: [], attendance: [], fees: [] });
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_new_stu' });
    clerkMocks.currentUser.mockResolvedValue({
      firstName: 'Zainab',
      lastName: 'Malik',
      emailAddresses: [{ emailAddress: 'zainab@brightpath.edu.pk' }],
      publicMetadata: { role: 'invalid-role', section: 'middle', class_name: 'Class 6-A' },
      imageUrl: 'https://img.example/z.png',
    });

    const profile = await getCurrentProfile();
    expect(profile.role).toBe('student');
    expect(profile.section).toBe('middle');
    expect(profile.class_name).toBe('Class 6-A');
    expect(profile.full_name).toBe('Zainab Malik');
    expect(mockDb.tables.get('results').length).toBe(5);
    expect(mockDb.tables.get('fees').length).toBe(2);
    expect(mockDb.tables.get('attendance').length).toBeGreaterThan(15);
  });

  it('supports principal and accountant roles and skips demo seeding for staff or when SEED_DEMO_ON_SIGNUP=false', async () => {
    mockDb = createMockSupabase({ profiles: [], results: [], attendance: [], fees: [] });
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_princ' });
    clerkMocks.currentUser.mockResolvedValue({
      firstName: 'Humaira',
      lastName: 'Aziz',
      emailAddresses: [{ emailAddress: 'principal@brightpath.edu.pk' }],
      publicMetadata: { role: 'principal' },
    });

    const principal = await getCurrentProfile();
    expect(principal.role).toBe('principal');
    expect(mockDb.tables.get('results').length).toBe(0);

    process.env.SEED_DEMO_ON_SIGNUP = 'false';
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu_noseed' });
    clerkMocks.currentUser.mockResolvedValue({
      firstName: 'Hamza',
      emailAddresses: [{ emailAddress: 'hamza@brightpath.edu.pk' }],
      publicMetadata: { role: 'student' },
    });
    const student = await getCurrentProfile();
    expect(student.role).toBe('student');
    expect(mockDb.tables.get('results').length).toBe(0);
  });
});

describe('lib/notifications helpers', () => {
  it('creates targeted and role-wide notifications and handles empty role lists', async () => {
    mockDb = createMockSupabase({
      profiles: [
        { id: 'p1', clerk_user_id: 'c1', role: 'teacher' },
        { id: 'p2', clerk_user_id: 'c2', role: 'teacher' },
        { id: 'p3', clerk_user_id: 'c3', role: 'student' },
      ],
      notifications: [],
    });

    const single = await createNotification({
      userId: 'p3',
      title: 'Welcome',
      body: 'Hello student',
      type: 'info',
      relatedId: 'rel-1',
    });
    expect(single.user_id).toBe('p3');

    const batch = await createNotificationForRole({
      role: 'teacher',
      title: 'Staff Meeting',
      body: 'Tomorrow at 2pm',
    });
    expect(batch.length).toBe(2);

    const empty = await createNotificationForRole({
      role: 'accountant',
      title: 'None',
      body: 'No accountants',
    });
    expect(empty).toEqual([]);
  });

  it('reads, counts, and marks notifications scoped to the current profile', async () => {
    mockDb = createMockSupabase({
      profiles: [{ id: 'p1', clerk_user_id: 'c1', role: 'student' }],
      notifications: [
        { id: 'n1', user_id: 'p1', title: 'One', read: false, created_at: '2026-12-01T10:00:00Z' },
        { id: 'n2', user_id: 'p1', title: 'Two', read: true, created_at: '2026-12-02T10:00:00Z' },
        { id: 'n3', user_id: 'p2', title: 'Other', read: false, created_at: '2026-12-03T10:00:00Z' },
      ],
    });
    clerkMocks.auth.mockResolvedValue({ userId: 'c1' });

    const unread = await getMyNotifications({ unreadOnly: true });
    expect(unread.map((n) => n.id)).toEqual(['n1']);
    expect(await getUnreadNotificationCount()).toBe(1);

    await markNotificationsRead({ ids: ['n1'] });
    expect(await getUnreadNotificationCount()).toBe(0);

    // Marking empty array does not throw.
    await markNotificationsRead({ ids: [] });
    await markAllNotificationsRead();
    expect(mockDb.tables.get('notifications').find((n) => n.id === 'n3').read).toBe(false);
  });
});

describe('lib/pdf helpers', () => {
  it('generates result card and fee receipt PDFs safely including empty/zero totals', () => {
    const emptyBlob = generateResultCardPdf({
      student: { name: 'Ali Raza', className: 'Class 4-A', section: 'Primary' },
      results: [],
      school: { name: 'BrightPath School' },
    });
    expect(emptyBlob).toBeInstanceOf(Blob);

    const fullBlob = generateResultCardPdf({
      student: { name: 'Sara Khan', className: 'Class 7-A', section: 'Middle' },
      results: [
        { subject: 'Mathematics', marks: 95, total: 100, grade: 'A+', term: 'Annual' },
        { subject: 'Science', marks: 88, total: 100, grade: 'A', term: 'Annual' },
      ],
      school: {},
    });
    expect(fullBlob).toBeInstanceOf(Blob);

    const feeBlob = generateFeeReceiptPdf({
      fee: { id: 'INV-1', invoiceNo: 'INV-2026-01', amount: 8500 },
      student: { name: 'Ali Raza', className: 'Class 4-A' },
      payment: { method: 'JazzCash' },
    });
    expect(feeBlob).toBeInstanceOf(Blob);
  });
});
