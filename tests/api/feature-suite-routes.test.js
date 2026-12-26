import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import crypto from 'node:crypto';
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

import {
  GET as getExams,
  POST as postExam,
  PATCH as patchExam,
  DELETE as deleteExam,
} from '@/app/api/exams/route';
import { POST as saveAttendance } from '@/app/api/attendance/route';
import { GET as getAnalytics } from '@/app/api/analytics/route';
import { GET as getAuditLogs } from '@/app/api/audit-logs/route';
import { GET as getDeliveries } from '@/app/api/notifications/deliveries/route';
import { GET as exportBulk, POST as importBulk } from '@/app/api/bulk/[type]/route';
import { POST as importProfiles } from '@/app/api/profiles/bulk/route';
import {
  GET as getHomeworkAttachments,
  POST as uploadHomeworkAttachment,
  DELETE as deleteHomeworkAttachment,
} from '@/app/api/homework/[id]/attachments/route';
import { GET as downloadHomeworkAttachment } from '@/app/api/homework/attachments/download/route';
import {
  GET as getMessages,
  POST as postMessage,
  PATCH as patchMessages,
} from '@/app/api/messages/route';
import { GET as getMessageAttachment } from '@/app/api/messages/attachment/route';
import { PATCH as updateResult } from '@/app/api/results/[id]/route';
import { GET as getCheckout, POST as postCheckout } from '@/app/api/fees/checkout/route';
import { POST as confirmCheckout } from '@/app/api/fees/checkout/confirm/route';
import { POST as stripeWebhook } from '@/app/api/fees/webhook/stripe/route';
import { threadKeyFor } from '@/lib/messages';

const jsonReq = (url, method, body) =>
  new Request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const asUser = (clerkId) => {
  clerkMocks.auth.mockResolvedValue({ userId: clerkId || null });
};

function seed() {
  mockDb = createMockSupabase({
    profiles: [
      { id: 'adm-1', clerk_user_id: 'clerk_adm', role: 'admin', full_name: 'Tariq Admin', email: 'admin@school.test' },
      { id: 'pri-1', clerk_user_id: 'clerk_pri', role: 'principal', full_name: 'Dr. Humaira', email: 'principal@school.test' },
      { id: 'acc-1', clerk_user_id: 'clerk_acc', role: 'accountant', full_name: 'Salman Accounts', email: 'accounts@school.test' },
      { id: 'tch-1', clerk_user_id: 'clerk_tch', role: 'teacher', full_name: 'Ms. Hina', email: 'hina@school.test' },
      { id: 'tch-2', clerk_user_id: 'clerk_tch2', role: 'teacher', full_name: 'Mr. Usman', email: 'usman@school.test' },
      { id: 'par-1', clerk_user_id: 'clerk_par', role: 'parent', full_name: 'Parent One', email: 'parent1@school.test', phone: '03001234567' },
      { id: 'par-2', clerk_user_id: 'clerk_par2', role: 'parent', full_name: 'Parent Two', email: 'parent2@school.test', phone: '03007654321' },
      { id: 'stu-1', clerk_user_id: 'clerk_stu', role: 'student', full_name: 'Ali Student', email: 'ali@school.test', section: 'primary', class_name: 'Class 4-A' },
      { id: 'stu-2', clerk_user_id: 'clerk_stu2', role: 'student', full_name: 'Sara Student', email: 'sara@school.test', section: 'secondary', class_name: 'Class 9-A' },
    ],
    classes: [
      { id: 'cls-1', name: 'Class 4-A', section: 'primary', teacher_id: 'tch-1' },
      { id: 'cls-2', name: 'Class 9-A', section: 'secondary', teacher_id: 'tch-2' },
    ],
    student_guardians: [
      { id: 'sg-1', parent_id: 'par-1', student_id: 'stu-1', relation: 'Father' },
      { id: 'sg-2', parent_id: 'par-2', student_id: 'stu-2', relation: 'Mother' },
    ],
    exam_schedules: [
      { id: 'ex-all', exam_name: 'Assembly Test', subject: 'General', exam_date: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10), section: 'All', start_time: '08:00' },
      { id: 'ex-pri', exam_name: 'Primary Math', exam_name_ur: 'پرائمری ریاضی', subject: 'Math', exam_date: new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10), section: 'Primary', start_time: '09:00', end_time: '10:00' },
      { id: 'ex-sec', exam_name: 'Secondary Physics', subject: 'Physics', exam_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10), section: 'Secondary', class_name: 'Class 9-A', start_time: '09:00' },
    ],
    attendance: [
      { id: 'att-row-1', student_id: 'stu-1', status: 'Present', date: '2026-12-18' },
      { id: 'att-row-2', student_id: 'stu-2', status: 'Absent', date: '2026-12-18' },
    ],
    results: [
      { id: 'res-1', student_id: 'stu-1', subject: 'Math', exam: 'Term 1', term: 'Term 1', marks: 80, total: 100, grade: 'A' },
      { id: 'res-2', student_id: 'stu-2', subject: 'Physics', exam: 'Term 1', term: 'Term 1', marks: 60, total: 100, grade: 'C' },
    ],
    fees: [
      { id: 'fee-1', student_id: 'stu-1', invoice_no: 'INV-1', amount: 1000, status: 'Pending', due_date: '2026-12-25' },
      { id: 'fee-2', student_id: 'stu-1', invoice_no: 'INV-2', amount: 500, status: 'Paid', due_date: '2026-11-25', paid_at: '2026-11-20T10:00:00Z' },
      { id: 'fee-3', student_id: 'stu-2', invoice_no: 'INV-3', amount: 800, status: 'Pending', due_date: '2026-12-26' },
    ],
    fee_transactions: [],
    homework: [
      { id: 'hw-1', section: 'Primary', class_name: 'Class 4-A', subject: 'Math', title: 'Ex 1', title_ur: 'مشق', due_date: '2026-12-20', created_by: 'tch-1' },
      { id: 'hw-2', section: 'Secondary', class_name: 'Class 9-A', subject: 'Physics', title: 'Lab', due_date: '2026-12-20', created_by: 'tch-2' },
    ],
    homework_attachments: [
      {
        id: 'hwa-1',
        homework_id: 'hw-1',
        uploaded_by: 'tch-1',
        file_name: 'worksheet.pdf',
        file_path: 'homework-attachments/tch-1/hw-1/1.pdf',
        file_size: 120,
        mime_type: 'application/pdf',
        created_at: '2026-12-18T09:00:00Z',
      },
    ],
    homework_submissions: [],
    messages: [
      {
        id: 'msg-1',
        sender_id: 'tch-1',
        recipient_id: 'par-1',
        student_id: 'stu-1',
        body: 'Hello parent',
        subject: 'Progress',
        read_at: null,
        created_at: '2026-12-18T10:00:00Z',
      },
      {
        id: 'msg-2',
        sender_id: 'tch-2',
        recipient_id: 'par-2',
        student_id: 'stu-2',
        body: 'Private note',
        read_at: null,
        created_at: '2026-12-18T11:00:00Z',
      },
    ],
    fee_payments: [],
    audit_logs: [
      {
        id: 'aud-1',
        actor_id: 'adm-1',
        actor_role: 'admin',
        action: 'seed.event',
        entity_type: 'test',
        entity_id: '1',
        summary: 'Seeded audit row',
        metadata: {},
        created_at: '2026-12-18T08:00:00Z',
      },
    ],
    notifications: [],
    notification_deliveries: [
      {
        id: 'del-1',
        notification_id: 'notif-1',
        user_id: 'stu-1',
        channel: 'email',
        destination: 'ali@school.test',
        status: 'sent',
        provider: 'resend',
        created_at: '2026-12-18T12:00:00Z',
      },
    ],
  });
  mockDb.tables.get('notifications').push({
    id: 'notif-1',
    user_id: 'stu-1',
    title: 'Fee reminder',
    type: 'fee',
    created_at: '2026-12-18T11:59:00Z',
  });
}

describe('Feature suite API routes', () => {
  beforeEach(() => {
    seed();
    asUser(null);
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    delete process.env.STRIPE_CURRENCY;
  });

  afterEach(() => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    delete process.env.STRIPE_CURRENCY;
    vi.unstubAllGlobals();
  });

  describe('Exam datesheet API', () => {
    it('requires authentication and scopes datesheets by role audience', async () => {
      expect((await getExams()).status).toBe(401);

      asUser('clerk_stu');
      const studentRes = await getExams();
      expect(studentRes.status).toBe(200);
      expect((await studentRes.json()).exams.map((e) => e.id)).toEqual(['ex-all', 'ex-pri']);

      asUser('clerk_par');
      const parentRes = await getExams();
      expect((await parentRes.json()).exams.map((e) => e.id)).toEqual(['ex-all', 'ex-pri']);

      asUser('clerk_tch');
      const teacherRes = await getExams();
      expect((await teacherRes.json()).exams.map((e) => e.id)).toEqual(['ex-all', 'ex-pri']);

      asUser('clerk_tch2');
      const otherTeacher = await getExams();
      expect((await otherTeacher.json()).exams.map((e) => e.id)).toEqual(['ex-all', 'ex-sec']);
    });

    it('allows only admin/principal to create, update and delete with validation and audit', async () => {
      const valid = {
        examName: 'Final Mathematics',
        subject: 'Mathematics',
        examDate: '2026-12-28',
        section: 'Secondary',
        className: 'Class 9-A',
        startTime: '09:00',
        endTime: '11:00',
      };

      asUser('clerk_stu');
      expect((await postExam(jsonReq('http://localhost/api/exams', 'POST', valid))).status).toBe(403);

      asUser('clerk_tch');
      expect((await postExam(jsonReq('http://localhost/api/exams', 'POST', valid))).status).toBe(403);

      asUser('clerk_adm');
      const invalid = await postExam(
        jsonReq('http://localhost/api/exams', 'POST', { examName: '', examDate: 'bad' })
      );
      expect(invalid.status).toBe(422);
      expect((await invalid.json()).errors).toEqual(
        expect.arrayContaining(['exam_name_required', 'subject_required', 'invalid_exam_date'])
      );

      const beforeNotifs = mockDb.tables.get('notifications').length;
      const created = await postExam(jsonReq('http://localhost/api/exams', 'POST', valid));
      expect(created.status).toBe(201);
      const createdExam = (await created.json()).exam;
      expect(createdExam).toMatchObject({
        examName: { en: 'Final Mathematics', ur: 'Final Mathematics' },
        subject: { en: 'Mathematics', ur: 'Mathematics' },
        section: 'Secondary',
        className: 'Class 9-A',
      });
      expect(mockDb.tables.get('exam_schedules').find((r) => r.id === createdExam.id).created_by).toBe('adm-1');

      // Students of the targeted section/class and their parent get notified.
      const addedNotifs = mockDb.tables.get('notifications').slice(beforeNotifs);
      expect(addedNotifs.map((n) => n.user_id).sort()).toEqual(['par-2', 'stu-2']);
      expect(addedNotifs.every((n) => n.type === 'exam')).toBe(true);

      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'exam.created' && r.entity_id === createdExam.id)).toBe(true);

      const patched = await patchExam(
        jsonReq('http://localhost/api/exams', 'PATCH', { id: createdExam.id, room: 'Hall B' })
      );
      expect(patched.status).toBe(200);
      expect((await patched.json()).exam.room).toBe('Hall B');

      const missingPatch = await patchExam(
        jsonReq('http://localhost/api/exams', 'PATCH', { id: 'missing', room: 'X' })
      );
      expect(missingPatch.status).toBe(404);

      const removed = await deleteExam(
        new Request(`http://localhost/api/exams?id=${createdExam.id}`, { method: 'DELETE' })
      );
      expect(removed.status).toBe(200);
      expect(mockDb.tables.get('exam_schedules').some((r) => r.id === createdExam.id)).toBe(false);
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'exam.deleted')).toBe(true);
    });
  });

  describe('Analytics, audit logs and delivery logs', () => {
    it('computes campus analytics and restricts access to leadership/finance roles', async () => {
      expect((await getAnalytics()).status).toBe(401);

      asUser('clerk_stu');
      expect((await getAnalytics()).status).toBe(403);
      asUser('clerk_tch');
      expect((await getAnalytics()).status).toBe(403);

      asUser('clerk_pri');
      const res = await getAnalytics();
      expect(res.status).toBe(200);
      const { analytics } = await res.json();
      expect(analytics.totals).toMatchObject({
        students: 2,
        teachers: 2,
        parents: 2,
        attendancePct: 50,
        averageScore: 70,
        billed: 2300,
        collected: 500,
        outstanding: 1800,
        collectionRate: 22,
      });
      expect(analytics.attendance.records).toBe(2);
      expect(analytics.results.records).toBe(2);
      expect(analytics.upcomingExams.length).toBeGreaterThan(0);
      expect(analytics.recentActivity.length).toBeGreaterThan(0);

      asUser('clerk_acc');
      expect((await getAnalytics()).status).toBe(200);
    });

    it('returns audit logs only to admin/principal with actor names and filters', async () => {
      expect((await getAuditLogs(new Request('http://localhost/api/audit-logs'))).status).toBe(401);

      asUser('clerk_stu');
      expect((await getAuditLogs(new Request('http://localhost/api/audit-logs'))).status).toBe(403);
      asUser('clerk_tch');
      expect((await getAuditLogs(new Request('http://localhost/api/audit-logs'))).status).toBe(403);

      asUser('clerk_pri');
      const res = await getAuditLogs(new Request('http://localhost/api/audit-logs?action=seed.event'));
      expect(res.status).toBe(200);
      const { logs } = await res.json();
      expect(logs.length).toBe(1);
      expect(logs[0]).toMatchObject({
        action: 'seed.event',
        actorName: 'Tariq Admin',
        actorEmail: 'admin@school.test',
      });

      const none = await getAuditLogs(new Request('http://localhost/api/audit-logs?action=other'));
      expect((await none.json()).logs).toEqual([]);
    });

    it('returns notification delivery log and provider state to admin/principal only', async () => {
      expect((await getDeliveries(new Request('http://localhost/api/notifications/deliveries'))).status).toBe(401);

      asUser('clerk_stu');
      expect((await getDeliveries(new Request('http://localhost/api/notifications/deliveries'))).status).toBe(403);

      asUser('clerk_adm');
      const res = await getDeliveries(new Request('http://localhost/api/notifications/deliveries?status=sent'));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.providers).toMatchObject({ email: false, whatsapp: false, push: false });
      expect(body.deliveries.length).toBe(1);
      expect(body.deliveries[0]).toMatchObject({
        channel: 'email',
        status: 'sent',
        userName: 'Ali Student',
        notificationTitle: 'Fee reminder',
      });

      const filtered = await getDeliveries(new Request('http://localhost/api/notifications/deliveries?status=failed'));
      expect((await filtered.json()).deliveries).toEqual([]);
    });
  });

  describe('Bulk CSV operations', () => {
    it('enforces role/type matrix and exports CSV with a BOM', async () => {
      asUser('clerk_acc');
      expect((await exportBulk(new Request('http://localhost/api/bulk/students'), { params: { type: 'students' } })).status).toBe(403);

      asUser('clerk_adm');
      const res = await exportBulk(new Request('http://localhost/api/bulk/students'), { params: { type: 'students' } });
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toContain('text/csv');
      const text = await res.text();
      expect(text).toContain('full_name,email,phone,section,class_name');
      expect(text).toContain('Ali Student');
      expect(res.headers.get('content-disposition')).toContain('brightpath-students-');

      const unknown = await exportBulk(new Request('http://localhost/api/bulk/library'), { params: { type: 'library' } });
      expect(unknown.status).toBe(404);

      asUser('clerk_pri');
      expect((await exportBulk(new Request('http://localhost/api/bulk/staff'), { params: { type: 'staff' } })).status).toBe(200);
    });

    it('supports dry-run validation, real student import and audit logging', async () => {
      asUser('clerk_adm');
      const csv = [
        'full_name,email,phone,section,class_name',
        'New Kid,newkid@school.test,03001112222,Primary,Class 3-A',
        ',bad-email,,Wrong,',
      ].join('\n');

      const beforeCount = mockDb.tables.get('profiles').length;
      const dry = await importBulk(
        jsonReq('http://localhost/api/bulk/students', 'POST', { csv, dryRun: true }),
        { params: { type: 'students' } }
      );
      expect(dry.status).toBe(200);
      const dryBody = await dry.json();
      expect(dryBody).toMatchObject({ dryRun: true, total: 2, valid: 1 });
      expect(dryBody.invalid[0].rowNumber).toBe(3);
      expect(dryBody.invalid[0].errors).toEqual(expect.arrayContaining(['full_name_required', 'invalid_section']));
      expect(mockDb.tables.get('profiles').length).toBe(beforeCount);

      const run = await importBulk(
        jsonReq('http://localhost/api/bulk/students', 'POST', { csv, dryRun: false }),
        { params: { type: 'students' } }
      );
      expect(run.status).toBe(200);
      const runBody = await run.json();
      expect(runBody).toMatchObject({ success: true, created: 1 });
      const inserted = mockDb.tables.get('profiles').find((p) => p.email === 'newkid@school.test');
      expect(inserted).toMatchObject({ role: 'student', section: 'primary', class_name: 'Class 3-A' });
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'bulk.students.imported')).toBe(true);

      // Duplicate email is skipped, not inserted twice.
      const dup = await importBulk(
        jsonReq('http://localhost/api/bulk/students', 'POST', { csv, dryRun: false }),
        { params: { type: 'students' } }
      );
      expect((await dup.json()).skipped[0].error).toBe('duplicate_email');

      const empty = await importBulk(
        jsonReq('http://localhost/api/bulk/students', 'POST', { csv: 'full_name,email\n', dryRun: false }),
        { params: { type: 'students' } }
      );
      expect(empty.status).toBe(400);
    });

    it('scopes teacher attendance imports to their own classes', async () => {
      asUser('clerk_tch');
      const csv = [
        'student_email,student_id,date,status',
        ',stu-1,2026-12-19,Present',
        ',stu-2,2026-12-19,Absent',
      ].join('\n');
      const res = await importBulk(
        jsonReq('http://localhost/api/bulk/attendance', 'POST', { csv, dryRun: false }),
        { params: { type: 'attendance' } }
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({ created: 1 });
      expect(body.skipped).toEqual([{ rowNumber: 3, error: 'student_not_in_your_classes' }]);
      const rows = mockDb.tables.get('attendance').filter((a) => a.date === '2026-12-19');
      expect(rows.map((a) => a.student_id)).toEqual(['stu-1']);

      // Teachers cannot import fees.
      const forbidden = await importBulk(
        jsonReq('http://localhost/api/bulk/fees', 'POST', { csv: 'student_id,amount\nstu-1,100', dryRun: true }),
        { params: { type: 'fees' } }
      );
      expect(forbidden.status).toBe(403);
    });

    it('creates and updates results from CSV for teachers within scope', async () => {
      asUser('clerk_tch');
      const csv = [
        'student_id,subject,exam,term,marks,total',
        'stu-1,Math,Term 1,Term 1,92,100',
        'stu-1,Science,Term 1,Term 1,75,100',
      ].join('\n');
      const res = await importBulk(
        jsonReq('http://localhost/api/bulk/results', 'POST', { csv, dryRun: false }),
        { params: { type: 'results' } }
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({ created: 1, updated: 1, skipped: [] });
      const math = mockDb.tables.get('results').find((r) => r.id === 'res-1');
      expect(math).toMatchObject({ marks: 92, grade: 'A+' });
      expect(mockDb.tables.get('results').some((r) => r.subject === 'Science' && r.student_id === 'stu-1')).toBe(true);
    });

    it('restricts admin profile bulk import to admins', async () => {
      const csv = 'role,full_name,email,section,class_name\nstudent,Bulk Student,bulk@school.test,middle,Class 5-A';
      asUser('clerk_pri');
      expect((await importProfiles(jsonReq('http://localhost/api/profiles/bulk', 'POST', { csv, dryRun: true }))).status).toBe(403);

      asUser('clerk_adm');
      const dry = await importProfiles(jsonReq('http://localhost/api/profiles/bulk', 'POST', { csv, dryRun: true }));
      expect(dry.status).toBe(200);
      expect(await dry.json()).toMatchObject({ dryRun: true, valid: 1 });

      const real = await importProfiles(jsonReq('http://localhost/api/profiles/bulk', 'POST', { csv, dryRun: false }));
      expect(real.status).toBe(200);
      expect(await real.json()).toMatchObject({ success: true, created: 1 });
      expect(mockDb.tables.get('profiles').some((p) => p.email === 'bulk@school.test')).toBe(true);
    });
  });

  describe('Homework attachments', () => {
    const formRequest = (form) => ({
      formData: async () => form,
      headers: new Headers(),
    });

    it('lets the owning teacher upload attachments with validation and audit', async () => {
      asUser(null);
      expect((await uploadHomeworkAttachment(formRequest(new FormData()), { params: { id: 'hw-1' } })).status).toBe(401);

      asUser('clerk_stu');
      expect((await uploadHomeworkAttachment(formRequest(new FormData()), { params: { id: 'hw-1' } })).status).toBe(403);

      const form = new FormData();
      form.append('file', new File(['worksheet'], 'notes.txt', { type: 'text/plain' }));
      asUser('clerk_tch');
      const ok = await uploadHomeworkAttachment(formRequest(form), { params: { id: 'hw-1' } });
      expect(ok.status).toBe(201);
      const payload = await ok.json();
      expect(payload.attachment).toMatchObject({
        homeworkId: 'hw-1',
        fileName: 'notes.txt',
        mimeType: 'text/plain',
      });
      expect(payload.attachment.downloadUrl).toContain('/api/homework/attachments/download?path=');
      expect(mockDb.storageUploads.some((u) => u.bucket === 'homework-attachments')).toBe(true);
      expect(mockDb.tables.get('homework_attachments').length).toBe(2);
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'homework.attachment_uploaded')).toBe(true);

      const badForm = new FormData();
      badForm.append('file', new File(['<script>'], 'evil.html', { type: 'text/html' }));
      const bad = await uploadHomeworkAttachment(formRequest(badForm), { params: { id: 'hw-1' } });
      expect(bad.status).toBe(400);
      expect((await bad.json()).error).toBe('invalid_file_type');

      // A teacher who does not own the homework cannot attach to it.
      asUser('clerk_tch2');
      const goodForm = new FormData();
      goodForm.append('file', new File(['pdf'], 'file.pdf', { type: 'application/pdf' }));
      expect((await uploadHomeworkAttachment(formRequest(goodForm), { params: { id: 'hw-1' } })).status).toBe(403);
    });

    it('scopes attachment downloads by student section, parent link and teacher ownership', async () => {
      const path = encodeURIComponent('homework-attachments/tch-1/hw-1/1.pdf');
      const req = () => new Request(`http://localhost/api/homework/attachments/download?path=${path}`);

      expect((await downloadHomeworkAttachment(req())).status).toBe(401);

      asUser('clerk_stu');
      const studentRes = await downloadHomeworkAttachment(req());
      expect(studentRes.status).toBe(200);
      expect((await studentRes.json()).signedUrl).toContain('https://storage.mock/');

      asUser('clerk_stu2');
      expect((await downloadHomeworkAttachment(req())).status).toBe(403);

      asUser('clerk_par');
      expect((await downloadHomeworkAttachment(req())).status).toBe(200);
      asUser('clerk_par2');
      expect((await downloadHomeworkAttachment(req())).status).toBe(403);

      asUser('clerk_tch');
      expect((await downloadHomeworkAttachment(req())).status).toBe(200);
      asUser('clerk_tch2');
      expect((await downloadHomeworkAttachment(req())).status).toBe(403);

      const missing = await downloadHomeworkAttachment(
        new Request('http://localhost/api/homework/attachments/download?path=missing.pdf')
      );
      expect(missing.status).toBe(404);
    });

    it('lists attachments for authorized users and lets owners delete them', async () => {
      asUser('clerk_tch');
      const list = await getHomeworkAttachments(new Request('http://localhost/api/homework/hw-1/attachments'), { params: { id: 'hw-1' } });
      expect(list.status).toBe(200);
      expect((await list.json()).attachments.map((a) => a.id)).toEqual(['hwa-1']);

      asUser('clerk_stu');
      const studentList = await getHomeworkAttachments(new Request('http://localhost/api/homework/hw-1/attachments'), { params: { id: 'hw-1' } });
      expect(studentList.status).toBe(200);
      asUser('clerk_stu2');
      expect((await getHomeworkAttachments(new Request('http://localhost/api/homework/hw-1/attachments'), { params: { id: 'hw-1' } })).status).toBe(403);

      asUser('clerk_tch2');
      const denied = await deleteHomeworkAttachment(
        new Request('http://localhost/api/homework/hw-1/attachments?attachmentId=hwa-1', { method: 'DELETE' }),
        { params: { id: 'hw-1' } }
      );
      expect(denied.status).toBe(403);

      asUser('clerk_tch');
      const deleted = await deleteHomeworkAttachment(
        new Request('http://localhost/api/homework/hw-1/attachments?attachmentId=hwa-1', { method: 'DELETE' }),
        { params: { id: 'hw-1' } }
      );
      expect(deleted.status).toBe(200);
      expect(mockDb.tables.get('homework_attachments').some((a) => a.id === 'hwa-1')).toBe(false);
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'homework.attachment_deleted')).toBe(true);
    });
  });

  describe('Result gradebook updates', () => {
    it('rejects missing, non-numeric and over-total marks without changing the grade', async () => {
      asUser('clerk_tch');
      const params = { id: 'res-1' };
      const result = mockDb.tables.get('results').find((row) => row.id === params.id);
      const before = { ...result };
      for (const marks of [undefined, null, '', ' ', false, [], 'words', -1, result.total + 1]) {
        const request = jsonReq('http://localhost/api/results/res-1', 'PATCH', { marks });
        expect((await updateResult(request, { params })).status).toBe(400);
      }
      expect(mockDb.tables.get('results').find((row) => row.id === params.id)).toEqual(before);
    });

    it('lets only the owning teacher or leadership update marks', async () => {
      asUser(null);
      expect(
        (await updateResult(jsonReq('http://localhost/api/results/res-1', 'PATCH', { marks: 90 }), { params: { id: 'res-1' } })).status
      ).toBe(401);

      asUser('clerk_par');
      const parentReq = jsonReq('http://localhost/api/results/res-1', 'PATCH', { marks: 90 });
      expect((await updateResult(parentReq, { params: { id: 'res-1' } })).status).toBe(403);

      asUser('clerk_tch2');
      const nonOwnerReq = jsonReq('http://localhost/api/results/res-1', 'PATCH', { marks: 90 });
      expect((await updateResult(nonOwnerReq, { params: { id: 'res-1' } })).status).toBe(403);

      asUser('clerk_tch');
      const ok = await updateResult(
        jsonReq('http://localhost/api/results/res-1', 'PATCH', { marks: 98 }),
        { params: { id: 'res-1' } }
      );
      expect(ok.status).toBe(200);
      const body = await ok.json();
      expect(body.result).toMatchObject({ id: 'res-1', marks: 98, grade: 'A+' });
      expect(
        mockDb.tables.get('audit_logs').some((r) => r.action === 'result.updated' && r.entity_id === 'res-1')
      ).toBe(true);

      asUser('clerk_adm');
      const adminRes = await updateResult(
        jsonReq('http://localhost/api/results/res-2', 'PATCH', { marks: 64 }),
        { params: { id: 'res-2' } }
      );
      expect(adminRes.status).toBe(200);
      expect((await adminRes.json()).result).toMatchObject({ id: 'res-2', marks: 64, grade: 'C' });
    });
  });

  describe('Attendance authorization', () => {
    it('BP-151 denies an out-of-roster batch before changing any attendance rows', async () => {
      asUser('clerk_tch');
      const before = mockDb.tables.get('attendance').map((row) => ({ ...row }));
      const response = await saveAttendance(jsonReq('http://localhost/api/attendance', 'POST', {
        date: '2026-12-18',
        records: { 'stu-1': 'L', 'stu-2': 'P' },
      }));
      expect(response.status).toBe(403);
      expect(mockDb.tables.get('attendance')).toEqual(before);

      const permitted = await saveAttendance(jsonReq('http://localhost/api/attendance', 'POST', {
        date: '2026-12-18',
        records: { 'stu-1': 'L' },
      }));
      expect(permitted.status).toBe(200);
      expect(await permitted.json()).toMatchObject({ saved: 1 });
    });
  });

  describe('Threaded messaging', () => {
    it('returns only the signed-in participant conversations with unread counts', async () => {
      expect((await getMessages()).status).toBe(401);

      asUser('clerk_par');
      const res = await getMessages();
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.messages.map((m) => m.id)).toEqual(['msg-1']);
      expect(body.threads.length).toBe(1);
      expect(body.threads[0]).toMatchObject({
        otherId: 'tch-1',
        subject: 'Progress',
        unreadCount: 1,
      });
      expect(body.threads[0].messages[0]).toMatchObject({ direction: 'received', studentId: 'stu-1' });
    });

    it('routes parent messages to the class teacher and teacher messages to linked parents', async () => {
      asUser('clerk_par');
      const parentRes = await postMessage(
        jsonReq('http://localhost/api/messages', 'POST', {
          childId: 'stu-1',
          subject: 'Homework question',
          body: 'Assalam-o-Alaikum, can you share the worksheet?',
        })
      );
      expect(parentRes.status).toBe(201);
      const parentPayload = await parentRes.json();
      expect(parentPayload.message).toMatchObject({
        senderId: 'par-1',
        recipientId: 'tch-1',
        otherId: 'tch-1',
        studentId: 'stu-1',
        subject: 'Homework question',
        direction: 'sent',
      });
      expect(parentPayload.message.threadKey).toBe(threadKeyFor('par-1', 'tch-1', 'stu-1'));
      expect(mockDb.tables.get('messages').some((m) => m.body.includes('worksheet') && m.recipient_id === 'tch-1')).toBe(true);
      expect(mockDb.tables.get('notifications').some((n) => n.user_id === 'tch-1' && n.type === 'message')).toBe(true);
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'message.sent')).toBe(true);

      // Parent cannot message a child they are not linked to.
      const unlinked = await postMessage(
        jsonReq('http://localhost/api/messages', 'POST', { childId: 'stu-2', body: 'Hello' })
      );
      expect(unlinked.status).toBe(403);
      expect((await unlinked.json()).error).toBe('child_not_linked');

      // Teacher can message a parent linked to their own class.
      asUser('clerk_tch');
      const teacherRes = await postMessage(
        jsonReq('http://localhost/api/messages', 'POST', {
          recipientId: 'par-1',
          studentId: 'stu-1',
          body: 'Tomorrow is revision day.',
        })
      );
      expect(teacherRes.status).toBe(201);
      const teacherMsg = (await teacherRes.json()).message;
      expect(teacherMsg).toMatchObject({ senderId: 'tch-1', recipientId: 'par-1', studentId: 'stu-1' });

      // Teacher cannot message an unrelated parent without an existing thread.
      asUser('clerk_tch2');
      const forbidden = await postMessage(
        jsonReq('http://localhost/api/messages', 'POST', { recipientId: 'par-1', body: 'Hello' })
      );
      expect(forbidden.status).toBe(403);
      expect((await forbidden.json()).error).toBe('parent_not_linked');

      // Non-parent/teacher roles cannot use messaging.
      asUser('clerk_adm');
      expect((await postMessage(jsonReq('http://localhost/api/messages', 'POST', { body: 'Hi' }))).status).toBe(403);
    });

    it('BP-205 supports multipart file attachments and limits downloads to participants', async () => {
      const form = new FormData();
      form.append('childId', 'stu-1');
      form.append('body', 'Please see attached note');
      form.append('file', new File(['note'], 'note.pdf', { type: 'application/pdf' }));
      asUser('clerk_par');
      const uploadRes = await postMessage({
        headers: new Headers({ 'content-type': 'multipart/form-data; boundary=test' }),
        formData: async () => form,
      });
      expect(uploadRes.status).toBe(201);
      const uploaded = (await uploadRes.json()).message;
      expect(uploaded.attachment).toMatchObject({
        name: 'note.pdf',
        mime: 'application/pdf',
        downloadUrl: expect.stringContaining('/api/messages/attachment?path='),
      });
      expect(mockDb.storageUploads.some((u) => u.bucket === 'message-attachments')).toBe(true);

      const path = uploaded.attachment.path;
      const req = () =>
        new Request(`http://localhost/api/messages/attachment?path=${encodeURIComponent(path)}`);
      asUser('clerk_tch');
      expect((await getMessageAttachment(req())).status).toBe(200);
      asUser('clerk_par');
      expect((await getMessageAttachment(req())).status).toBe(200);
      asUser('clerk_adm');
      expect((await getMessageAttachment(req())).status).toBe(403);
      asUser('clerk_pri');
      expect((await getMessageAttachment(req())).status).toBe(403);
      asUser('clerk_par2');
      expect((await getMessageAttachment(req())).status).toBe(403);
      asUser('clerk_stu');
      expect((await getMessageAttachment(req())).status).toBe(403);
    });

    it('marks received messages read for a participant thread only', async () => {
      asUser('clerk_par');
      const res = await patchMessages(
        jsonReq('http://localhost/api/messages', 'PATCH', { withProfileId: 'tch-1', studentId: 'stu-1' })
      );
      expect(res.status).toBe(200);
      const { updated } = await res.json();
      expect(updated.length).toBe(1);
      expect(updated[0].id).toBe('msg-1');
      expect(updated[0].read_at).toBeTruthy();
      // The unrelated message stays unread.
      expect(mockDb.tables.get('messages').find((m) => m.id === 'msg-2').read_at).toBeNull();

      const bad = await patchMessages(
        jsonReq('http://localhost/api/messages', 'PATCH', {})
      );
      expect(bad.status).toBe(400);
    });
  });

  describe('Online fee gateway', () => {
    it('honestly reports unconfigured gateway and refuses checkout before Stripe is set', async () => {
      asUser(null);
      expect((await getCheckout(new Request('http://localhost/api/fees/checkout'))).status).toBe(401);

      asUser('clerk_par');
      const statusRes = await getCheckout(new Request('http://localhost/api/fees/checkout'));
      expect(statusRes.status).toBe(200);
      expect(await statusRes.json()).toMatchObject({ provider: 'stripe', configured: false });

      const checkout = await postCheckout(
        jsonReq('http://localhost/api/fees/checkout', 'POST', { invoiceId: 'fee-1' })
      );
      expect(checkout.status).toBe(503);
      expect((await checkout.json()).error).toBe('gateway_not_configured');
      expect(mockDb.tables.get('fee_payments').length).toBe(0);
    });

    it('creates a Stripe Checkout Session for a linked child invoice and rejects unrelated parents', async () => {
      process.env.STRIPE_SECRET_KEY = 'sk_test_abc';
      const fetchSpy = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'cs_test_new',
          url: 'https://checkout.stripe.com/c/pay/cs_test_new',
          mode: 'payment',
        }),
      });
      vi.stubGlobal('fetch', fetchSpy);

      asUser('clerk_par2');
      const forbidden = await postCheckout(
        jsonReq('http://localhost/api/fees/checkout', 'POST', { invoiceId: 'fee-1' })
      );
      expect(forbidden.status).toBe(403);

      asUser('clerk_par');
      const res = await postCheckout(
        jsonReq('http://localhost/api/fees/checkout', 'POST', { invoiceId: 'fee-1' })
      );
      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body).toMatchObject({
        configured: true,
        provider: 'stripe',
        sessionId: 'cs_test_new',
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_new',
      });
      const paymentRow = mockDb.tables.get('fee_payments')[0];
      expect(paymentRow).toMatchObject({
        fee_id: 'fee-1',
        student_id: 'stu-1',
        initiated_by: 'par-1',
        provider_session_id: 'cs_test_new',
        status: 'Pending',
      });
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const [url, init] = fetchSpy.mock.calls[0];
      expect(url).toBe('https://api.stripe.com/v1/checkout/sessions');
      const params = new URLSearchParams(init.body);
      expect(params.get('metadata[fee_id]')).toBe('fee-1');
      expect(params.get('line_items[0][price_data][unit_amount]')).toBe('100000');
      expect(params.get('success_url')).toContain('/fees?payment=success&session_id={CHECKOUT_SESSION_ID}');
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'fee.checkout_created')).toBe(true);

      // Paid invoice cannot be checked out again.
      const paid = await postCheckout(
        jsonReq('http://localhost/api/fees/checkout', 'POST', { invoiceId: 'fee-2' })
      );
      expect(paid.status).toBe(409);
      expect((await paid.json()).error).toBe('already_paid');
    });

    it('verifies and settles a signed Stripe webhook idempotently', async () => {
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
      mockDb.tables.get('fee_payments').push({
        id: 'pay-1',
        fee_id: 'fee-1',
        student_id: 'stu-1',
        initiated_by: 'par-1',
        provider: 'stripe',
        provider_session_id: 'cs_test_123',
        amount: 1000,
        currency: 'pkr',
        status: 'Pending',
        created_at: '2026-12-18T12:00:00Z',
      });

      const payload = JSON.stringify({
        id: 'evt_1',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_test_123',
            payment_status: 'paid',
            payment_intent: 'pi_123',
            amount_total: 100000,
            currency: 'pkr',
            metadata: { fee_id: 'fee-1', student_id: 'stu-1' },
          },
        },
      });

      const unsigned = await stripeWebhook(
        new Request('http://localhost/api/fees/webhook/stripe', { method: 'POST', body: payload })
      );
      expect(unsigned.status).toBe(400);

      const ts = Math.floor(Date.now() / 1000);
      const sig = crypto.createHmac('sha256', 'whsec_test').update(`${ts}.${payload}`).digest('hex');
      const signedReq = () =>
        new Request('http://localhost/api/fees/webhook/stripe', {
          method: 'POST',
          headers: { 'stripe-signature': `t=${ts},v1=${sig}` },
          body: payload,
        });

      const responses = await Promise.all([stripeWebhook(signedReq()), stripeWebhook(signedReq())]);
      expect(responses.map((response) => response.status)).toEqual([200, 200]);
      const results = await Promise.all(responses.map((response) => response.json()));
      expect(results).toEqual(expect.arrayContaining([
        { received: true, settled: true, feeId: 'fee-1' },
        { received: true, duplicate: true },
      ]));

      expect(mockDb.tables.get('fees').find((f) => f.id === 'fee-1').status).toBe('Paid');
      expect(mockDb.tables.get('fee_transactions').length).toBe(1);
      expect(mockDb.tables.get('fee_transactions')[0]).toMatchObject({
        fee_id: 'fee-1',
        method: 'Stripe Checkout',
        reference: 'pi_123',
        status: 'Completed',
      });
      expect(mockDb.tables.get('fee_payments').find((p) => p.id === 'pay-1').status).toBe('Completed');
      expect(mockDb.tables.get('audit_logs').some((r) => r.action === 'fee.gateway_paid')).toBe(true);
      expect(mockDb.tables.get('notifications').some((n) => n.user_id === 'stu-1' && n.type === 'fee')).toBe(true);

      const duplicate = await stripeWebhook(signedReq());
      expect(duplicate.status).toBe(200);
      expect(await duplicate.json()).toMatchObject({ received: true, duplicate: true });
      expect(mockDb.tables.get('fee_transactions').length).toBe(1);
    });

    it('returns webhook_not_configured when the signing secret is missing', async () => {
      const res = await stripeWebhook(
        new Request('http://localhost/api/fees/webhook/stripe', { method: 'POST', body: '{}' })
      );
      expect(res.status).toBe(503);
      expect((await res.json()).error).toBe('webhook_not_configured');
    });

    it('confirms a paid checkout session with Stripe server-side and settles once', async () => {
      process.env.STRIPE_SECRET_KEY = 'sk_test_confirm';
      mockDb.tables.get('fee_payments').push({
        id: 'pay-2',
        fee_id: 'fee-1',
        student_id: 'stu-1',
        initiated_by: 'par-1',
        provider: 'stripe',
        provider_session_id: 'cs_confirm_1',
        amount: 1000,
        currency: 'pkr',
        status: 'Pending',
      });
      const fetchSpy = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'cs_confirm_1',
          payment_status: 'paid',
          payment_intent: 'pi_confirm_1',
          amount_total: 100000,
          currency: 'pkr',
          metadata: { fee_id: 'fee-1', student_id: 'stu-1' },
        }),
      });
      vi.stubGlobal('fetch', fetchSpy);

      asUser('clerk_par2');
      const denied = await confirmCheckout(
        jsonReq('http://localhost/api/fees/checkout/confirm', 'POST', { sessionId: 'cs_confirm_1' })
      );
      expect(denied.status).toBe(403);

      asUser('clerk_par');
      const res = await confirmCheckout(
        jsonReq('http://localhost/api/fees/checkout/confirm', 'POST', { sessionId: 'cs_confirm_1' })
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.status).toBe('Completed');
      expect(body.payment).toMatchObject({
        id: 'pay-2',
        status: 'Completed',
        provider_payment_id: 'pi_confirm_1',
      });
      expect(fetchSpy.mock.calls[0][0]).toContain('/v1/checkout/sessions/cs_confirm_1');
      expect(mockDb.tables.get('fees').find((f) => f.id === 'fee-1').status).toBe('Paid');
      expect(mockDb.tables.get('fee_transactions').length).toBe(1);

      // Calling confirm again returns the completed session without double-charging/settling.
      const again = await confirmCheckout(
        jsonReq('http://localhost/api/fees/checkout/confirm', 'POST', { sessionId: 'cs_confirm_1' })
      );
      expect(again.status).toBe(200);
      expect(await again.json()).toMatchObject({ status: 'Completed' });
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(mockDb.tables.get('fee_transactions').length).toBe(1);

      // Pending Stripe session does not settle.
      mockDb.tables.get('fees').find((f) => f.id === 'fee-3').status = 'Pending';
      mockDb.tables.get('fee_payments').push({
        id: 'pay-3',
        fee_id: 'fee-3',
        student_id: 'stu-2',
        initiated_by: 'par-2',
        provider: 'stripe',
        provider_session_id: 'cs_pending',
        amount: 800,
        currency: 'pkr',
        status: 'Pending',
      });
      fetchSpy.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 'cs_pending', payment_status: 'unpaid' }),
      });
      asUser('clerk_par2');
      const pending = await confirmCheckout(
        jsonReq('http://localhost/api/fees/checkout/confirm', 'POST', { sessionId: 'cs_pending' })
      );
      expect(pending.status).toBe(200);
      expect((await pending.json()).status).toBe('Pending');
      expect(mockDb.tables.get('fees').find((f) => f.id === 'fee-3').status).toBe('Pending');
    });
  });
});
