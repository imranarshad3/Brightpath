import { describe, expect, it, vi, afterEach } from 'vitest';
import { parseCsv, parseCsvObjects, toCsv, normalizeProfileImportRow } from '@/lib/csv';
import {
  BULK_COLUMNS,
  BULK_TYPES,
  gradeFor,
  normalizeBulkRow,
} from '@/lib/bulk';
import { normalizeExamPayload, shapeExam } from '@/lib/exams';
import { verifyStripeSignature, stripeCurrency, isStripeConfigured } from '@/lib/payments/stripe';
import { sanitizeUploadName, validateUploadFile } from '@/lib/uploads';
import { getDeliveryProviderStatus, deliverNotification } from '@/lib/notificationDelivery';
import { threadKeyFor } from '@/lib/messages';
import { auditRequestMeta } from '@/lib/audit';

describe('CSV parser and serializer', () => {
  it('parses quoted cells, escaped quotes, CRLF and BOM', () => {
    const csv = '\uFEFFname,notes\r\n"Ali","Line 1, ""quoted"""\r\n"Sara","Multi\nline"\r\n';
    expect(parseCsv(csv)).toEqual([
      ['name', 'notes'],
      ['Ali', 'Line 1, "quoted"'],
      ['Sara', 'Multi\nline'],
    ]);
  });

  it('skips blank rows and normalizes header aliases', () => {
    const rows = parseCsvObjects('Full Name,Email Address,Class,Level\nZara Khan,zara@example.com,Class 4-A,Primary\n,,\n');
    expect(rows).toEqual([
      {
        full_name: 'Zara Khan',
        email: 'zara@example.com',
        class_name: 'Class 4-A',
        section: 'Primary',
      },
    ]);
  });

  it('serializes columns with RFC-4180 escaping and accepts label objects', () => {
    const out = toCsv(
      [{ a: 'hello, world', b: 'say "hi"', c: null }],
      [{ key: 'a', label: 'A Col' }, { key: 'b', label: 'B' }, { key: 'c', label: 'C' }]
    );
    expect(out).toBe('A Col,B,C\r\n"hello, world","say ""hi""",\r\n');
  });

  it('returns just headers when serializing empty rows with explicit columns', () => {
    expect(toCsv([], [{ key: 'x', label: 'X' }])).toBe('X\n');
  });
});

describe('Profile bulk import validation', () => {
  it('validates required fields, roles and sections', () => {
    const bad = normalizeProfileImportRow(
      { role: 'admin', full_name: '', email: 'bad', section: 'unknown' },
      0
    );
    expect(bad.rowNumber).toBe(2);
    expect(bad.errors).toContain('full_name_required');
    expect(bad.errors).toContain('invalid_role');
    expect(bad.errors).toContain('invalid_email');

    const missingSection = normalizeProfileImportRow(
      { role: 'student', full_name: 'Ali', section: '' },
      0
    );
    expect(missingSection.errors).toContain('section_required');

    const studentMissing = normalizeProfileImportRow({ role: 'student', full_name: 'Ali', section: 'primary' }, 2);
    expect(studentMissing.errors).toContain('class_name_required');

    const goodTeacher = normalizeProfileImportRow(
      { role: 'teacher', full_name: 'Ms. Hina', email: 'HINA@example.com', section: 'ignored' },
      1
    );
    expect(goodTeacher.errors).toEqual([]);
    expect(goodTeacher.rowNumber).toBe(3);
    expect(goodTeacher.value.email).toBe('hina@example.com');
    expect(goodTeacher.value.section).toBeNull();
  });
});

describe('Bulk row normalization', () => {
  it('exposes every resource with column definitions', () => {
    expect(BULK_TYPES).toEqual(expect.arrayContaining(['students', 'staff', 'fees', 'attendance', 'results']));
    for (const type of BULK_TYPES) {
      expect(BULK_COLUMNS[type].length).toBeGreaterThan(0);
      expect(BULK_COLUMNS[type].every((c) => c.key && c.label)).toBe(true);
    }
  });

  it('maps grade bands', () => {
    expect(gradeFor(90, 100)).toBe('A+');
    expect(gradeFor(80, 100)).toBe('A');
    expect(gradeFor(70, 100)).toBe('B');
    expect(gradeFor(60, 100)).toBe('C');
    expect(gradeFor(50, 100)).toBe('D');
    expect(gradeFor(49, 100)).toBe('E');
    expect(gradeFor(0, 0)).toBe('E');
  });

  it('normalizes student and staff rows', () => {
    const student = normalizeBulkRow('students', {
      full_name: 'Ayesha Noor',
      email: 'AYESHA@example.com',
      section: 'Middle',
      class_name: 'Class 6-A',
    });
    expect(student.errors).toEqual([]);
    expect(student.value).toMatchObject({
      role: 'student',
      full_name: 'Ayesha Noor',
      email: 'ayesha@example.com',
      section: 'middle',
      class_name: 'Class 6-A',
    });

    const invalidStudent = normalizeBulkRow('students', { full_name: 'X', section: 'college', email: 'nope' });
    expect(invalidStudent.errors).toEqual(
      expect.arrayContaining(['invalid_email', 'invalid_section'])
    );

    const staff = normalizeBulkRow('staff', { name: 'Mr. Kamran', phone: '03001234567' });
    expect(staff.errors).toEqual([]);
    expect(staff.value).toMatchObject({ role: 'teacher', section: null, phone: '03001234567' });
  });

  it('validates fees rows including dates, amounts and statuses', () => {
    const ok = normalizeBulkRow('fees', {
      student_email: 'ali@example.com',
      amount: '4500',
      due_date: '2026-12-31',
      status: 'paid',
    });
    expect(ok.errors).toEqual([]);
    expect(ok.value).toMatchObject({
      student_email: 'ali@example.com',
      amount: 4500,
      due_date: '2026-12-31',
      status: 'Paid',
    });
    expect(ok.value.paid_at).toBeTruthy();

    const bad = normalizeBulkRow('fees', {
      amount: '-5',
      due_date: '2026-02-30',
      status: 'Waived',
    });
    expect(bad.errors).toEqual(
      expect.arrayContaining([
        'student_identifier_required',
        'invalid_amount',
        'invalid_due_date',
        'invalid_status',
      ])
    );
  });

  it('validates attendance and result rows', () => {
    const att = normalizeBulkRow('attendance', {
      student_id: 'stu-1',
      date: '2026-12-19',
      status: 'late',
    });
    expect(att.errors).toEqual([]);
    expect(att.value).toMatchObject({ status: 'Late', date: '2026-12-19' });

    const badAtt = normalizeBulkRow('attendance', { date: '19-12-2026', status: 'Holiday' });
    expect(badAtt.errors).toEqual(
      expect.arrayContaining(['student_identifier_required', 'invalid_date', 'invalid_status'])
    );

    const result = normalizeBulkRow('results', {
      student_id: 'stu-1',
      subject: 'Mathematics',
      marks: '85',
      total: '100',
    });
    expect(result.errors).toEqual([]);
    expect(result.value).toMatchObject({
      subject: 'Mathematics',
      exam: 'Term 1',
      term: 'Term 1',
      marks: 85,
      total: 100,
      grade: 'A',
    });

    const badResult = normalizeBulkRow('results', {
      student_email: 'ali@example.com',
      subject: '',
      marks: '120',
      total: '100',
    });
    expect(badResult.errors).toEqual(
      expect.arrayContaining(['subject_required', 'marks_exceed_total'])
    );
  });

  it('flags unknown resource types', () => {
    const out = normalizeBulkRow('library', {});
    expect(out.errors).toContain('unknown_bulk_type');
  });
});

describe('Exam payload validation and shaping', () => {
  it('accepts camelCase payloads and applies defaults', () => {
    const { value, errors } = normalizeExamPayload({
      examName: 'Mid Term Mathematics',
      examNameUr: 'مڈ ٹرم ریاضی',
      subject: 'Mathematics',
      examDate: '2026-12-22',
      section: 'primary',
      startTime: '09:00',
      endTime: '10:30',
      room: 'Hall A',
    });
    expect(errors).toEqual([]);
    expect(value).toMatchObject({
      exam_name: 'Mid Term Mathematics',
      exam_name_ur: 'مڈ ٹرم ریاضی',
      subject: 'Mathematics',
      exam_date: '2026-12-22',
      section: 'Primary',
      start_time: '09:00',
      end_time: '10:30',
      room: 'Hall A',
    });
  });

  it('accepts snake_case, rejects invalid dates, sections and time order', () => {
    const { value, errors } = normalizeExamPayload({
      exam_name: 'Final Science',
      subject: 'Science',
      exam_date: '2026-02-30',
      section: 'university',
      start_time: '11:00',
      end_time: '10:00',
    });
    expect(errors).toEqual(
      expect.arrayContaining([
        'invalid_exam_date',
        'invalid_section',
        'end_before_start',
      ])
    );
    expect(value.exam_name).toBe('Final Science');
  });

  it('supports partial updates without requiring all fields', () => {
    const ok = normalizeExamPayload({ id: 'e1', room: 'Lab 2' }, { partial: true });
    expect(ok.errors).toEqual([]);
    expect(ok.value).toEqual({ room: 'Lab 2' });

    const bad = normalizeExamPayload({ examName: '' }, { partial: true });
    expect(bad.errors).toContain('exam_name_required');
  });

  it('shapes database rows for portals', () => {
    const shaped = shapeExam({
      id: 'exam-1',
      exam_name: 'Mid Term',
      exam_name_ur: 'مڈ ٹرم',
      subject: 'Math',
      subject_ur: null,
      section: 'Primary',
      class_name: 'Class 4-A',
      exam_date: '2026-12-22',
      start_time: '09:00:00',
      end_time: '10:30:00',
    });
    expect(shaped).toMatchObject({
      id: 'exam-1',
      examName: { en: 'Mid Term', ur: 'مڈ ٹرم' },
      subject: { en: 'Math', ur: 'Math' },
      startTime: '09:00',
      endTime: '10:30',
      section: 'Primary',
    });
    expect(shapeExam(null)).toBeNull();
  });
});

describe('Stripe helpers', () => {
  afterEach(() => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_CURRENCY;
    vi.unstubAllGlobals();
  });

  it('verifies valid HMAC signatures and rejects tampered or stale ones', async () => {
    const crypto = await import('node:crypto');
    const secret = 'whsec_test_secret';
    const rawBody = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`${timestamp}.${rawBody}`)
      .digest('hex');

    expect(
      verifyStripeSignature({
        rawBody,
        signatureHeader: `t=${timestamp},v1=${signature}`,
        secret,
      })
    ).toBe(true);
    expect(
      verifyStripeSignature({
        rawBody: `${rawBody} `,
        signatureHeader: `t=${timestamp},v1=${signature}`,
        secret,
      })
    ).toBe(false);
    expect(
      verifyStripeSignature({
        rawBody,
        signatureHeader: `t=${timestamp - 1000},v1=${signature}`,
        secret,
        tolerance: 300,
      })
    ).toBe(false);
    expect(verifyStripeSignature({ rawBody, signatureHeader: '', secret })).toBe(false);
    expect(verifyStripeSignature({ rawBody, signatureHeader: `t=${timestamp},v1=${signature}`, secret: '' })).toBe(false);
  });

  it('reports configured state and currency from env', () => {
    expect(isStripeConfigured()).toBe(false);
    expect(stripeCurrency()).toBe('pkr');
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_CURRENCY = 'USD';
    expect(isStripeConfigured()).toBe(true);
    expect(stripeCurrency()).toBe('usd');
  });
});

describe('Upload validation', () => {
  it('sanitizes filenames and enforces size and MIME allow-list', () => {
    expect(sanitizeUploadName('../evil\\name\u0000.pdf')).toBe('.._evil_name.pdf');
    expect(sanitizeUploadName('')).toBe('file');

    expect(validateUploadFile({ name: 'a.pdf', type: 'application/pdf', size: 1024 })).toMatchObject({
      ok: true,
      ext: 'pdf',
      fileName: 'a.pdf',
    });
    expect(validateUploadFile({ name: 'a.exe', type: 'application/x-msdownload', size: 10 })).toEqual({
      ok: false,
      error: 'invalid_file_type',
    });
    expect(validateUploadFile({ name: 'a.pdf', type: 'application/pdf', size: 10 * 1024 * 1024 + 1 })).toEqual({
      ok: false,
      error: 'file_too_large',
    });
    expect(validateUploadFile({ name: 'a.pdf', type: 'application/pdf', size: 0 })).toEqual({
      ok: false,
      error: 'file_empty',
    });
    expect(validateUploadFile(null)).toEqual({ ok: false, error: 'file_required' });
  });
});

describe('Notification delivery gating', () => {
  afterEach(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.NOTIFICATION_EMAIL_FROM;
    delete process.env.WHATSAPP_ACCESS_TOKEN;
    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    delete process.env.PUSH_WEBHOOK_URL;
  });

  it('reports no providers configured by default and attempts no network call', async () => {
    const status = getDeliveryProviderStatus();
    expect(status.email).toBe(false);
    expect(status.whatsapp).toBe(false);
    expect(status.push).toBe(false);

    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const result = await deliverNotification({
      notification: { id: 'n1', title: 'Hi', body: 'Body' },
      profile: { id: 'u1', email: 'u1@example.com', phone: '03001234567' },
    });
    expect(result).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('enables each channel only when its env credentials exist', () => {
    process.env.RESEND_API_KEY = 're_test';
    process.env.NOTIFICATION_EMAIL_FROM = 'school@example.com';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_token';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '1234';
    process.env.PUSH_WEBHOOK_URL = 'https://push.example.com/hook';
    const status = getDeliveryProviderStatus();
    expect(status).toMatchObject({ email: true, whatsapp: true, push: true });
  });
});

describe('Message thread keys and audit metadata', () => {
  it('builds stable thread keys regardless of participant order', () => {
    expect(threadKeyFor('b', 'a', 'stu-1')).toBe('a:b:stu-1');
    expect(threadKeyFor('a', 'b', 'stu-1')).toBe('a:b:stu-1');
    expect(threadKeyFor('a', 'b')).toBe('a:b:general');
  });

  it('extracts request metadata without throwing on missing requests', () => {
    expect(auditRequestMeta(null)).toEqual({ ip: null, userAgent: null });
    const req = new Request('http://localhost/api/audit-logs', {
      headers: {
        'x-forwarded-for': '203.0.113.5, 10.0.0.1',
        'user-agent': 'VitestAgent/1.0',
      },
    });
    expect(auditRequestMeta(req)).toEqual({
      ip: '203.0.113.5',
      userAgent: 'VitestAgent/1.0',
    });
  });
});
