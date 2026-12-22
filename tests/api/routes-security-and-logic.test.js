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

import { GET as getMe } from '@/app/api/me/route';
import { GET as getAdmissions, POST as postAdmission } from '@/app/api/admissions/route';
import { GET as getAdmissionById, PATCH as patchAdmissionById } from '@/app/api/admissions/[id]/route';
import {
  GET as getEvents,
  POST as postEvent,
  PATCH as patchEvent,
  DELETE as deleteEvent,
} from '@/app/api/academic-events/route';
import { POST as payFee } from '@/app/api/fees/pay/route';
import { GET as getFeeReceipt } from '@/app/api/fees/receipt/[id]/route';
import { GET as getFeeTransactions, POST as postFeeTransaction } from '@/app/api/fee-transactions/route';
import { GET as downloadFile } from '@/app/api/files/download/route';
import { GET as getHomework } from '@/app/api/homework/route';
import { PATCH as patchHomework } from '@/app/api/homework/[id]/route';
import { POST as submitHomework } from '@/app/api/homework/[id]/submit/route';
import { GET as getNotices } from '@/app/api/notices/route';
import { GET as getNotifications, PATCH as patchNotifications } from '@/app/api/notifications/route';
import { GET as getQuizAttemptsOld, POST as postQuizAttemptOld } from '@/app/api/quiz-attempts/route';
import { GET as getQuizAttempts, POST as postQuizAttempt } from '@/app/api/quiz/attempts/route';
import { QUIZ_BANK } from '@/lib/schoolData';

const jsonReq = (url, method, body) =>
  new Request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

function seedProfilesAndData() {
  mockDb = createMockSupabase({
    profiles: [
      { id: 'stu-1', clerk_user_id: 'clerk_stu1', role: 'student', full_name: 'Ali Raza', section: 'primary', class_name: 'Class 4-A' },
      { id: 'stu-2', clerk_user_id: 'clerk_stu2', role: 'student', full_name: 'Sara Khan', section: 'middle', class_name: 'Class 7-A' },
      { id: 'tch-1', clerk_user_id: 'clerk_tch1', role: 'teacher', full_name: 'Ms. Hina', section: 'primary' },
      { id: 'acc-1', clerk_user_id: 'clerk_acc1', role: 'accountant', full_name: 'Salman Qadir' },
      { id: 'adm-1', clerk_user_id: 'clerk_adm1', role: 'admin', full_name: 'Tariq Mehmood' },
      { id: 'pri-1', clerk_user_id: 'clerk_pri1', role: 'principal', full_name: 'Dr. Humaira' },
    ],
    admissions: [
      { id: 'app-1', applicant_name: 'Zara', email: 'zara@example.com', section: 'Primary', status: 'New' },
    ],
    academic_events: [
      { id: 'ev-1', title: 'Exam', event_date: '2026-12-18', start_time: '09:00', category: 'exam', section: 'All' },
    ],
    fees: [
      { id: 'fee-1', student_id: 'stu-1', invoice_no: 'INV-1', amount: 8500, status: 'Pending', due_date: '2026-12-10' },
      { id: 'fee-2', student_id: 'stu-1', invoice_no: 'INV-2', amount: 8500, status: 'Paid', due_date: '2026-11-10', paid_at: '2026-11-05T10:00:00Z' },
    ],
    fee_transactions: [
      { id: 'tx-1', fee_id: 'fee-2', student_id: 'stu-1', amount: 8500, method: 'Cash', status: 'Completed' },
    ],
    homework: [
      { id: 'hw-p', section: 'Primary', class_name: 'Class 4-A', subject: 'Math', title: 'Ex 1', due_date: '2026-12-10' },
      { id: 'hw-m', section: 'Middle', class_name: 'Class 7-A', subject: 'Science', title: 'Ch 2', due_date: '2026-12-11' },
    ],
    homework_submissions: [],
    file_uploads: [
      { id: 'fu-1', student_id: 'stu-1', homework_id: 'hw-p', file_name: 'work.pdf', file_path: 'homework-submissions/stu-1/hw-p/1.pdf' },
    ],
    notices: [
      { id: 'not-1', title: 'Old Notice', pinned: false, published_at: '2026-12-01T10:00:00Z' },
      { id: 'not-2', title: 'Pinned Notice', pinned: true, published_at: '2026-11-01T10:00:00Z' },
    ],
    notifications: [
      { id: 'n-1', user_id: 'stu-1', title: 'Unread', read: false, created_at: '2026-12-02T10:00:00Z' },
      { id: 'n-2', user_id: 'stu-1', title: 'Read', read: true, created_at: '2026-12-01T10:00:00Z' },
      { id: 'n-3', user_id: 'stu-2', title: 'Other Student', read: false, created_at: '2026-12-03T10:00:00Z' },
    ],
    quiz_attempts: [],
  });
}

describe('API route security, RBAC & logic verification', () => {
  beforeEach(() => {
    seedProfilesAndData();
    clerkMocks.auth.mockResolvedValue({ userId: null });
  });

  it('GET /api/me requires authentication and returns current profile', async () => {
    expect((await getMe()).status).toBe(401);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    const res = await getMe();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.profile.id).toBe('stu-1');
  });

  it('POST /api/admissions validates inputs and GET/PATCH restrict PII to admin/principal', async () => {
    const badName = await postAdmission(jsonReq('http://localhost/api/admissions', 'POST', { applicant_name: 'A', email: 'a@b.com' }));
    expect(badName.status).toBe(422);

    const badEmail = await postAdmission(jsonReq('http://localhost/api/admissions', 'POST', { applicant_name: 'Zaid Ali', email: 'invalid' }));
    expect(badEmail.status).toBe(422);

    const okCreate = await postAdmission(jsonReq('http://localhost/api/admissions', 'POST', {
      applicant_name: 'Zaid Ali',
      email: 'zaid@example.com',
      section: 'InvalidSection',
    }));
    expect(okCreate.status).toBe(201);
    expect(mockDb.tables.get('admissions').at(-1).section).toBe('Primary');

    // Unauthenticated & student blocked from listing or reading admission PII (IDOR guard)
    expect((await getAdmissions()).status).toBe(401);
    expect((await getAdmissionById(new Request('http://localhost/api/admissions/app-1'), { params: { id: 'app-1' } })).status).toBe(401);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    expect((await getAdmissions()).status).toBe(403);
    expect((await getAdmissionById(new Request('http://localhost/api/admissions/app-1'), { params: { id: 'app-1' } })).status).toBe(403);

    // Principal can list, read, and review
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_pri1' });
    const listRes = await getAdmissions();
    expect(listRes.status).toBe(200);
    expect((await listRes.json()).admissions.length).toBe(2);

    const missingGet = await getAdmissionById(new Request('http://localhost/api/admissions/missing'), { params: { id: 'missing' } });
    expect(missingGet.status).toBe(404);

    const badPatch = await patchAdmissionById(
      jsonReq('http://localhost/api/admissions/app-1', 'PATCH', { status: 'Invalid' }),
      { params: { id: 'app-1' } }
    );
    expect(badPatch.status).toBe(422);

    const okPatch = await patchAdmissionById(
      jsonReq('http://localhost/api/admissions/app-1', 'PATCH', { status: 'Enrolled', remarks: 'Verified' }),
      { params: { id: 'app-1' } }
    );
    expect(okPatch.status).toBe(200);
    const patched = (await okPatch.json()).admission;
    expect(patched.status).toBe('Enrolled');
    expect(patched.remarks).toBe('Verified');
    expect(patched.reviewed_by).toBe('pri-1');
  });

  it('academic-events enforces RBAC, field allow-listing (mass assignment guard), and 404 checks', async () => {
    expect((await getEvents()).status).toBe(200);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    expect((await postEvent(jsonReq('http://localhost/api/academic-events', 'POST', { title: 'X', event_date: '2026-12-20' }))).status).toBe(403);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_tch1' });
    expect((await postEvent(jsonReq('http://localhost/api/academic-events', 'POST', { title: 'Quiz Day', event_date: '2026-12-20' }))).status).toBe(201);
    expect((await patchEvent(jsonReq('http://localhost/api/academic-events', 'PATCH', { id: 'ev-1', title: 'Hacked' }))).status).toBe(403);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_adm1' });
    // Mass-assignment attempt with only disallowed field -> 422
    const disallowed = await patchEvent(jsonReq('http://localhost/api/academic-events', 'PATCH', { id: 'ev-1', created_at: '1999-01-01' }));
    expect(disallowed.status).toBe(422);

    const missing = await patchEvent(jsonReq('http://localhost/api/academic-events', 'PATCH', { id: 'nope', title: 'New' }));
    expect(missing.status).toBe(404);

    const okPatch = await patchEvent(jsonReq('http://localhost/api/academic-events', 'PATCH', {
      id: 'ev-1',
      title: 'Updated Exam',
      malicious_col: 'drop',
    }));
    expect(okPatch.status).toBe(200);
    const updatedRow = mockDb.tables.get('academic_events').find((e) => e.id === 'ev-1');
    expect(updatedRow.title).toBe('Updated Exam');
    expect(updatedRow.malicious_col).toBeUndefined();

    expect((await deleteEvent(new Request('http://localhost/api/academic-events?id=ev-1', { method: 'DELETE' }))).status).toBe(200);
  });

  it('fees/pay, fee-transactions, and fees/receipt enforce ownership, idempotency, and amount invariants', async () => {
    // Student 2 cannot pay or view Student 1's fee/receipt
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu2' });
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-1' }))).status).toBe(403);
    expect((await getFeeReceipt(new Request('http://localhost/api/fees/receipt/fee-1'), { params: { id: 'fee-1' } })).status).toBe(403);

    // Teacher has no finance access
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_tch1' });
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-1' }))).status).toBe(403);
    expect((await getFeeReceipt(new Request('http://localhost/api/fees/receipt/fee-1'), { params: { id: 'fee-1' } })).status).toBe(403);

    // Students and guardians cannot self-mark an invoice paid at the desk;
    // online settlement must go through the verified gateway checkout.
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-1' }))).status).toBe(403);
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-2' }))).status).toBe(403);

    // Finance staff record desk payments with amount and idempotency checks
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_acc1' });
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-1', amount: 1 }))).status).toBe(422);
    expect((await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', { invoiceId: 'fee-2' }))).status).toBe(409);

    const payRes = await payFee(jsonReq('http://localhost/api/fees/pay', 'POST', {
      invoiceId: 'fee-1',
      paymentMethod: 'JazzCash',
      gateway: 'jazzcash',
      amount: 8500,
    }));
    expect(payRes.status).toBe(200);
    expect(mockDb.tables.get('fees').find((f) => f.id === 'fee-1').status).toBe('Paid');
    expect(mockDb.tables.get('fee_transactions').length).toBe(2);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });

    // Student 1 GET /api/fee-transactions only sees own transactions
    const stuTxRes = await getFeeTransactions();
    expect(stuTxRes.status).toBe(200);
    expect((await stuTxRes.json()).transactions.every((t) => t.student_id === 'stu-1')).toBe(true);

    // Accountant validations on POST /api/fee-transactions
    expect((await postFeeTransaction(jsonReq('http://localhost/api/fee-transactions', 'POST', {
      fee_id: 'fee-1',
      student_id: 'stu-1',
      amount: 100,
      method: 'Cash',
    }))).status).toBe(403);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_acc1' });
    expect((await postFeeTransaction(jsonReq('http://localhost/api/fee-transactions', 'POST', {
      fee_id: 'fee-1',
      student_id: 'stu-1',
      amount: -50,
      method: 'Cash',
    }))).status).toBe(422);

    expect((await postFeeTransaction(jsonReq('http://localhost/api/fee-transactions', 'POST', {
      fee_id: 'fee-1',
      student_id: 'stu-2',
      amount: 8500,
      method: 'Cash',
    }))).status).toBe(422);

    expect((await postFeeTransaction(jsonReq('http://localhost/api/fee-transactions', 'POST', {
      fee_id: 'fee-1',
      student_id: 'stu-1',
      amount: 8500,
      method: 'Cash',
    }))).status).toBe(409); // already Paid above
  });

  it.each([8499.99, 8500.01])('BP-167 rejects a fee transaction for %s without settling the invoice', async (amount) => {
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_acc1' });
    const before = mockDb.tables.get('fee_transactions').length;
    const response = await postFeeTransaction(jsonReq('http://localhost/api/fee-transactions', 'POST', {
      fee_id: 'fee-1',
      student_id: 'stu-1',
      amount,
      method: 'Cash',
    }));
    expect(response.status).toBe(422);
    expect(mockDb.tables.get('fee_transactions')).toHaveLength(before);
    expect(mockDb.tables.get('fees').find((fee) => fee.id === 'fee-1').status).toBe('Pending');
  });

  it('homework routes enforce section matching, upload validation, and safe extensions', async () => {
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' }); // primary student

    const hwList = await (await getHomework()).json();
    expect(hwList.section).toBe('Primary');
    expect(hwList.homework.map((h) => h.id)).toEqual(['hw-p']);

    // Cross-section submission blocked for students
    const crossSubmit = await submitHomework(
      { formData: async () => new FormData() },
      { params: { id: 'hw-m' } }
    );
    expect(crossSubmit.status).toBe(403);

    // Malformed non-multipart payload returns 400 (not 500)
    const badBody = await submitHomework(
      { formData: async () => { throw new TypeError('not form data'); } },
      { params: { id: 'hw-p' } }
    );
    expect(badBody.status).toBe(400);

    // Oversized file rejected
    const bigForm = {
      get: () => ({ name: 'big.pdf', size: 11 * 1024 * 1024, type: 'application/pdf' }),
    };
    expect((await submitHomework({ formData: async () => bigForm }, { params: { id: 'hw-p' } })).status).toBe(400);

    // Disallowed MIME rejected
    const badMime = {
      get: () => ({ name: 'hack.js', size: 100, type: 'application/javascript' }),
    };
    expect((await submitHomework({ formData: async () => badMime }, { params: { id: 'hw-p' } })).status).toBe(400);

    // Valid upload sanitizes extension to .pdf and fixes Urdu notification
    const okForm = {
      get: () => ({ name: '../../evil.exe', size: 1024, type: 'application/pdf' }),
    };
    const okSub = await submitHomework({ formData: async () => okForm }, { params: { id: 'hw-p' } });
    expect(okSub.status).toBe(201);
    const uploadedPath = mockDb.tables.get('file_uploads').at(-1).file_path;
    expect(uploadedPath).toMatch(/^homework-submissions\/stu-1\/hw-p\/\d+\.pdf$/);
    const notif = mockDb.tables.get('notifications').at(-1);
    expect(notif.body_ur).toBe('آپ کا ہوم ورک جمع کرا دیا گیا ہے۔');

    // PATCH toggle
    const patchRes = await patchHomework(
      jsonReq('http://localhost/api/homework/hw-p', 'PATCH', { status: 'Pending' }),
      { params: { id: 'hw-p' } }
    );
    expect(patchRes.status).toBe(200);
    expect((await patchRes.json()).submission.stars).toBe(0);
  });

  it('files/download enforces ownership/staff RBAC and generates signed URL', async () => {
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu2' });
    expect((await downloadFile(new Request('http://localhost/api/files/download?path=homework-submissions/stu-1/hw-p/1.pdf'))).status).toBe(403);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    expect((await downloadFile(new Request('http://localhost/api/files/download'))).status).toBe(400);
    expect((await downloadFile(new Request('http://localhost/api/files/download?path=missing.pdf'))).status).toBe(404);

    const okRes = await downloadFile(new Request('http://localhost/api/files/download?path=homework-submissions/stu-1/hw-p/1.pdf'));
    expect(okRes.status).toBe(200);
    expect((await okRes.json()).signedUrl).toContain('homework-submissions/stu-1/hw-p/1.pdf');
  });

  it('notices returns pinned first, and notifications API enforces 401 and clamps limits', async () => {
    const noticesBody = await (await getNotices()).json();
    expect(noticesBody.notices.map((n) => n.id)).toEqual(['not-2', 'not-1']);

    // Unauthenticated notifications must return 401
    expect((await getNotifications(new Request('http://localhost/api/notifications'))).status).toBe(401);
    expect((await patchNotifications(jsonReq('http://localhost/api/notifications', 'PATCH', { all: true }))).status).toBe(401);

    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });
    // NaN limit does not fail
    const notifRes = await getNotifications(new Request('http://localhost/api/notifications?limit=abc&unread=true'));
    expect(notifRes.status).toBe(200);
    const notifData = await notifRes.json();
    expect(notifData.unreadCount).toBe(1);
    expect(notifData.notifications.map((n) => n.id)).toEqual(['n-1']);

    // Invalid PATCH payload
    expect((await patchNotifications(jsonReq('http://localhost/api/notifications', 'PATCH', { ids: [123] }))).status).toBe(400);
    expect((await patchNotifications(jsonReq('http://localhost/api/notifications', 'PATCH', { ids: ['n-1'] }))).status).toBe(200);
  });

  it('quiz-attempts and quiz/attempts grade server-side and reject tampered/invalid payloads', async () => {
    clerkMocks.auth.mockResolvedValue({ userId: 'clerk_stu1' });

    expect((await postQuizAttempt(jsonReq('http://localhost/api/quiz/attempts', 'POST', { section: 'Invalid', score: 50 }))).status).toBe(400);
    expect((await postQuizAttemptOld(jsonReq('http://localhost/api/quiz-attempts', 'POST', { section: 'Primary', score: 150 }))).status).toBe(422);

    // Tampered score=100 when all answers are wrong -> server computes real score 0%
    const wrongAnswers = QUIZ_BANK.Primary.questions.map((q) => (q.answer + 1) % 4);
    const tamperedRes = await postQuizAttempt(jsonReq('http://localhost/api/quiz/attempts', 'POST', {
      section: 'Primary',
      score: 100,
      correct: 5,
      totalQuestions: 5,
      timeTaken: 45,
      answers: wrongAnswers,
    }));
    expect(tamperedRes.status).toBe(201);
    const tamperedAttempt = (await tamperedRes.json()).attempt;
    expect(tamperedAttempt.score).toBe(0);
    expect(tamperedAttempt.correct).toBe(0);

    // Correct answers on legacy /api/quiz-attempts endpoint
    const rightAnswers = Object.fromEntries(QUIZ_BANK.Middle.questions.map((q, idx) => [idx, q.answer]));
    const okOld = await postQuizAttemptOld(jsonReq('http://localhost/api/quiz-attempts', 'POST', {
      section: 'Middle',
      answers: rightAnswers,
      time_taken: 30,
    }));
    expect(okOld.status).toBe(201);
    expect((await okOld.json()).attempt.score).toBe(100);

    const listNew = await (await getQuizAttempts()).json();
    const listOld = await (await getQuizAttemptsOld()).json();
    expect(listNew.attempts.length).toBe(2);
    expect(listOld.attempts.length).toBe(2);
  });
});
