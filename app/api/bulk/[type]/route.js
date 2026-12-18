import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canBulkOperation } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';
import { parseCsvObjects, toCsv } from '@/lib/csv';
import {
  BULK_COLUMNS,
  BULK_TYPES,
  normalizeBulkRow,
} from '@/lib/bulk';

export const dynamic = 'force-dynamic';

const MAX_ROWS = 1000;
const FINANCE_ROLES = new Set(['admin', 'principal', 'accountant']);

async function readImportPayload(request) {
  const contentType = String(request.headers.get('content-type') || '');
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    return { csv: String(body.csv || ''), dryRun: Boolean(body.dryRun) };
  }
  const csv = await request.text();
  const { searchParams } = new URL(request.url);
  return { csv, dryRun: searchParams.get('dryRun') === 'true' };
}

function csvError(errors) {
  const first = errors[0] || 'unknown_error';
  const messages = {
    unauthenticated: [401, 'unauthenticated'],
    forbidden: [403, 'forbidden'],
    unknown_bulk_type: [404, 'unknown_bulk_type'],
    csv_required: [400, 'csv_required'],
    too_many_rows: [422, 'too_many_rows'],
  };
  const [status, code] = messages[first] || [422, first];
  return NextResponse.json({ error: code, errors }, { status });
}

async function allowedStudentIds(db, profile) {
  if (profile.role !== 'teacher') return null;
  const { data: classes, error: classError } = await db
    .from('classes')
    .select('name')
    .eq('teacher_id', profile.id);
  if (classError) throw classError;
  const names = new Set((classes || []).map((c) => c.name).filter(Boolean));
  if (!names.size) return new Set();
  const { data: students, error: studentError } = await db
    .from('profiles')
    .select('id, class_name')
    .eq('role', 'student');
  if (studentError) throw studentError;
  return new Set((students || []).filter((s) => names.has(s.class_name)).map((s) => s.id));
}

async function exportRows(db, profile, type) {
  if (type === 'students' || type === 'staff') {
    const role = type === 'students' ? 'student' : 'teacher';
    const { data, error } = await db
      .from('profiles')
      .select('role, full_name, email, phone, section, class_name')
      .eq('role', role)
      .order('full_name', { ascending: true });
    if (error) throw error;
    return { rows: data || [], columns: type === 'students' ? BULK_COLUMNS.students : BULK_COLUMNS.staff };
  }

  const profilesRes = await db
    .from('profiles')
    .select('id, full_name, email, class_name, section, role')
    .eq('role', 'student');
  if (profilesRes.error) throw profilesRes.error;
  const students = profilesRes.data || [];
  const byId = new Map(students.map((s) => [s.id, s]));
  const allowed = await allowedStudentIds(db, profile);

  if (type === 'fees') {
    let query = db
      .from('fees')
      .select('id, student_id, invoice_no, amount, due_date, status, paid_at')
      .order('due_date', { ascending: false });
    const { data, error } = await query;
    if (error) throw error;
    const rows = (data || [])
      .filter((f) => !allowed || allowed.has(f.student_id))
      .map((f) => {
        const s = byId.get(f.student_id);
        return {
          student_email: s?.email || '',
          student_id: f.student_id,
          student_name: s?.full_name || '',
          invoice_no: f.invoice_no || '',
          amount: f.amount,
          due_date: f.due_date || '',
          status: f.status || '',
          paid_at: f.paid_at || '',
        };
      });
    return {
      rows,
      columns: [
        { key: 'student_email', label: 'student_email' },
        { key: 'student_id', label: 'student_id' },
        { key: 'student_name', label: 'student_name' },
        ...BULK_COLUMNS.fees.slice(2),
        { key: 'paid_at', label: 'paid_at' },
      ],
    };
  }

  if (type === 'attendance') {
    const { data, error } = await db
      .from('attendance')
      .select('student_id, date, status')
      .order('date', { ascending: false });
    if (error) throw error;
    const rows = (data || [])
      .filter((a) => !allowed || allowed.has(a.student_id))
      .map((a) => {
        const s = byId.get(a.student_id);
        return {
          student_email: s?.email || '',
          student_id: a.student_id,
          student_name: s?.full_name || '',
          date: a.date,
          status: a.status,
        };
      });
    return {
      rows,
      columns: [
        { key: 'student_email', label: 'student_email' },
        { key: 'student_id', label: 'student_id' },
        { key: 'student_name', label: 'student_name' },
        { key: 'date', label: 'date' },
        { key: 'status', label: 'status' },
      ],
    };
  }

  // results
  const { data, error } = await db
    .from('results')
    .select('id, student_id, subject, exam, term, marks, total, grade')
    .order('subject', { ascending: true });
  if (error) throw error;
  const rows = (data || [])
    .filter((r) => !allowed || allowed.has(r.student_id))
    .map((r) => {
      const s = byId.get(r.student_id);
      return {
        student_email: s?.email || '',
        student_id: r.student_id,
        student_name: s?.full_name || '',
        subject: r.subject,
        exam: r.exam || '',
        term: r.term || '',
        marks: r.marks,
        total: r.total || 100,
        grade: r.grade || '',
      };
    });
  return {
    rows,
    columns: [
      { key: 'student_email', label: 'student_email' },
      { key: 'student_id', label: 'student_id' },
      { key: 'student_name', label: 'student_name' },
      ...BULK_COLUMNS.results.slice(2),
    ],
  };
}

export async function GET(_request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    const { type } = await params;
    if (!BULK_TYPES.includes(type)) {
      return csvError(['unknown_bulk_type']);
    }
    if (!canBulkOperation({ role: profile.role, type, mode: 'export' })) {
      return csvError(['forbidden']);
    }

    const db = supabaseAdmin();
    const { rows, columns } = await exportRows(db, profile, type);
    const csv = toCsv(rows, columns);
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="brightpath-${type}-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('GET /api/bulk/[type]', err);
    return NextResponse.json({ error: 'export_failed' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    const { type } = await params;
    if (!BULK_TYPES.includes(type)) {
      return csvError(['unknown_bulk_type']);
    }
    if (!canBulkOperation({ role: profile.role, type, mode: 'import' })) {
      return csvError(['forbidden']);
    }

    const { csv, dryRun } = await readImportPayload(request);
    const parsed = parseCsvObjects(csv);
    if (!parsed.length) {
      return csvError(['csv_required']);
    }
    if (parsed.length > MAX_ROWS) {
      return csvError(['too_many_rows']);
    }

    const invalid = [];
    const valid = [];
    parsed.forEach((row, index) => {
      const result = normalizeBulkRow(type, row, index);
      if (result.errors.length) {
        invalid.push({ rowNumber: result.rowNumber, errors: result.errors });
      } else {
        valid.push({ rowNumber: result.rowNumber, value: result.value });
      }
    });

    if (dryRun) {
      return NextResponse.json({
        dryRun: true,
        type,
        total: parsed.length,
        valid: valid.length,
        invalid,
      });
    }

    const db = supabaseAdmin();
    const { data: profiles, error: profileError } = await db
      .from('profiles')
      .select('id, full_name, email, role, class_name, section');
    if (profileError) throw profileError;
    const byEmail = new Map(
      (profiles || [])
        .filter((p) => p.email)
        .map((p) => [String(p.email).toLowerCase(), p])
    );
    const byId = new Map((profiles || []).map((p) => [p.id, p]));
    const allowed = await allowedStudentIds(db, profile);

    const created = [];
    const updated = [];
    const skipped = [];

    if (type === 'students' || type === 'staff') {
      const seenEmails = new Set(
        (profiles || []).map((p) => String(p.email || '').toLowerCase()).filter(Boolean)
      );
      for (const entry of valid) {
        const value = entry.value;
        const emailKey = value.email ? value.email.toLowerCase() : '';
        if (emailKey && seenEmails.has(emailKey)) {
          skipped.push({ rowNumber: entry.rowNumber, error: 'duplicate_email' });
          continue;
        }
        const insert = {
          clerk_user_id: `manual:${value.role}:${crypto.randomUUID()}`,
          role: value.role,
          full_name: value.full_name,
          email: value.email,
          phone: value.phone,
          section: value.section,
          class_name: value.class_name,
        };
        const { data, error } = await db.from('profiles').insert(insert).select().single();
        if (error) {
          skipped.push({ rowNumber: entry.rowNumber, error: 'insert_failed' });
          continue;
        }
        if (emailKey) seenEmails.add(emailKey);
        byId.set(data.id, data);
        if (emailKey) byEmail.set(emailKey, data);
        created.push({ rowNumber: entry.rowNumber, id: data.id });
      }
    } else {
      const resolveStudent = (value) => {
        if (value.student_id && byId.has(value.student_id)) {
          const s = byId.get(value.student_id);
          return s?.role === 'student' ? s : null;
        }
        if (value.student_email) return byEmail.get(value.student_email) || null;
        return null;
      };

      if (type === 'fees') {
        if (!FINANCE_ROLES.has(profile.role)) {
          return csvError(['forbidden']);
        }
        const existingRes = await db.from('fees').select('id, student_id, invoice_no');
        if (existingRes.error) throw existingRes.error;
        const existing = existingRes.data || [];
        const keyOf = (studentId, invoiceNo) => `${studentId}:${invoiceNo || ''}`;
        const seen = new Set(existing.map((f) => keyOf(f.student_id, f.invoice_no)));

        for (const entry of valid) {
          const value = entry.value;
          const student = resolveStudent(value);
          if (!student) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'student_not_found' });
            continue;
          }
          const invoiceNo =
            value.invoice_no ||
            `INV-${value.due_date ? value.due_date.slice(0, 7).replace('-', '') : 'FEE'}-${student.id.slice(0, 6).toUpperCase()}`;
          const key = keyOf(student.id, invoiceNo);
          if (seen.has(key)) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'duplicate_invoice' });
            continue;
          }
          const insert = {
            student_id: student.id,
            invoice_no: invoiceNo,
            amount: value.amount,
            due_date: value.due_date || new Date().toISOString().slice(0, 10),
            status: value.status,
            paid_at: value.paid_at || null,
          };
          const { data, error } = await db.from('fees').insert(insert).select().single();
          if (error) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'insert_failed' });
            continue;
          }
          seen.add(key);
          created.push({ rowNumber: entry.rowNumber, id: data.id });
        }
      } else if (type === 'attendance') {
        const rows = [];
        for (const entry of valid) {
          const value = entry.value;
          const student = resolveStudent(value);
          if (!student) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'student_not_found' });
            continue;
          }
          if (allowed && !allowed.has(student.id)) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'student_not_in_your_classes' });
            continue;
          }
          rows.push({
            rowNumber: entry.rowNumber,
            student_id: student.id,
            date: value.date,
            status: value.status,
          });
        }
        for (const row of rows) {
          const { error } = await db
            .from('attendance')
            .upsert(
              { student_id: row.student_id, date: row.date, status: row.status },
              { onConflict: 'student_id,date' }
            );
          if (error) skipped.push({ rowNumber: row.rowNumber, error: 'upsert_failed' });
          else created.push({ rowNumber: row.rowNumber, studentId: row.student_id, date: row.date });
        }
      } else if (type === 'results') {
        const rows = [];
        for (const entry of valid) {
          const value = entry.value;
          const student = resolveStudent(value);
          if (!student) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'student_not_found' });
            continue;
          }
          if (allowed && !allowed.has(student.id)) {
            skipped.push({ rowNumber: entry.rowNumber, error: 'student_not_in_your_classes' });
            continue;
          }
          rows.push({ rowNumber: entry.rowNumber, student, value });
        }
        for (const row of rows) {
          const { value, student } = row;
          const { data: existing, error: findError } = await db
            .from('results')
            .select('id')
            .eq('student_id', student.id)
            .eq('subject', value.subject)
            .eq('exam', value.exam)
            .maybeSingle();
          if (findError) {
            skipped.push({ rowNumber: row.rowNumber, error: 'lookup_failed' });
            continue;
          }
          if (existing) {
            const { error } = await db
              .from('results')
              .update({
                marks: value.marks,
                total: value.total,
                term: value.term,
                grade: value.grade,
              })
              .eq('id', existing.id);
            if (error) skipped.push({ rowNumber: row.rowNumber, error: 'update_failed' });
            else updated.push({ rowNumber: row.rowNumber, id: existing.id });
          } else {
            const { data, error } = await db
              .from('results')
              .insert({
                student_id: student.id,
                subject: value.subject,
                exam: value.exam,
                term: value.term,
                marks: value.marks,
                total: value.total,
                grade: value.grade,
              })
              .select()
              .single();
            if (error) skipped.push({ rowNumber: row.rowNumber, error: 'insert_failed' });
            else created.push({ rowNumber: row.rowNumber, id: data.id });
          }
        }
      }
    }

    await logAudit({
      profile,
      action: `bulk.${type}.imported`,
      entityType: type,
      summary: `Bulk imported ${type}: ${created.length} created, ${updated.length} updated, ${skipped.length} skipped`,
      metadata: {
        type,
        total: parsed.length,
        created: created.length,
        updated: updated.length,
        skipped: skipped.length,
        invalid: invalid.length,
      },
      request,
    });

    return NextResponse.json({
      success: true,
      type,
      total: parsed.length,
      created: created.length,
      updated: updated.length,
      skipped,
      invalid,
    });
  } catch (err) {
    console.error('POST /api/bulk/[type]', err);
    return NextResponse.json({ error: 'import_failed' }, { status: 500 });
  }
}
