/**
 * Pure CSV validation/normalisation helpers for bulk school operations.
 * No Supabase or Clerk imports so the rules are unit-testable.
 */

const SECTIONS = { primary: 'primary', middle: 'middle', secondary: 'secondary' };

export const BULK_COLUMNS = {
  students: [
    { key: 'full_name', label: 'full_name' },
    { key: 'email', label: 'email' },
    { key: 'phone', label: 'phone' },
    { key: 'section', label: 'section' },
    { key: 'class_name', label: 'class_name' },
  ],
  staff: [
    { key: 'full_name', label: 'full_name' },
    { key: 'email', label: 'email' },
    { key: 'phone', label: 'phone' },
  ],
  fees: [
    { key: 'student_email', label: 'student_email' },
    { key: 'student_id', label: 'student_id' },
    { key: 'invoice_no', label: 'invoice_no' },
    { key: 'amount', label: 'amount' },
    { key: 'due_date', label: 'due_date' },
    { key: 'status', label: 'status' },
  ],
  attendance: [
    { key: 'student_email', label: 'student_email' },
    { key: 'student_id', label: 'student_id' },
    { key: 'date', label: 'date' },
    { key: 'status', label: 'status' },
  ],
  results: [
    { key: 'student_email', label: 'student_email' },
    { key: 'student_id', label: 'student_id' },
    { key: 'subject', label: 'subject' },
    { key: 'exam', label: 'exam' },
    { key: 'term', label: 'term' },
    { key: 'marks', label: 'marks' },
    { key: 'total', label: 'total' },
    { key: 'grade', label: 'grade' },
  ],
};

export const BULK_TYPES = Object.keys(BULK_COLUMNS);

export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late', 'Leave'];
export const FEE_STATUSES = ['Pending', 'Paid', 'Overdue'];

export function gradeFor(marks, total = 100) {
  const pct = total > 0 ? (marks / total) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'E';
}

function cell(row, ...keys) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
      return String(row[key]).trim();
    }
  }
  return '';
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Validate one parsed CSV row for a bulk resource.
 * Returns `{ rowNumber, value, errors }`.
 */
export function normalizeBulkRow(type, row = {}, index = 0) {
  const rowNumber = index + 2; // header is row 1
  const errors = [];
  const value = {};

  if (type === 'students' || type === 'staff') {
    const name = cell(row, 'full_name', 'name');
    if (!name) errors.push('full_name_required');
    else if (name.length > 140) errors.push('full_name_too_long');
    else value.full_name = name;

    const email = cell(row, 'email').toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('invalid_email');
    else value.email = email || null;

    const phone = cell(row, 'phone');
    if (phone && phone.length > 40) errors.push('phone_too_long');
    else value.phone = phone || null;

    if (type === 'students') {
      const rawSection = cell(row, 'section').toLowerCase();
      const section = SECTIONS[rawSection];
      if (rawSection && !section) errors.push('invalid_section');
      value.section = section || 'primary';
      const className = cell(row, 'class_name', 'class');
      if (className.length > 80) errors.push('class_name_too_long');
      value.class_name = className || null;
      value.role = 'student';
    } else {
      value.role = 'teacher';
      value.section = null;
      value.class_name = null;
    }
    return { rowNumber, value, errors };
  }

  if (type === 'fees') {
    const studentEmail = cell(row, 'student_email', 'email').toLowerCase();
    const studentId = cell(row, 'student_id');
    if (!studentEmail && !studentId) errors.push('student_identifier_required');
    value.student_email = studentEmail || null;
    value.student_id = studentId || null;

    const invoiceNo = cell(row, 'invoice_no', 'invoice');
    if (invoiceNo.length > 80) errors.push('invoice_no_too_long');
    value.invoice_no = invoiceNo || null;

    const amount = Number(cell(row, 'amount'));
    if (!Number.isFinite(amount) || amount <= 0) errors.push('invalid_amount');
    else value.amount = amount;

    const dueDate = cell(row, 'due_date', 'due');
    if (dueDate && !validDate(dueDate)) errors.push('invalid_due_date');
    value.due_date = dueDate || null;

    const rawStatus = cell(row, 'status');
    const status = FEE_STATUSES.find((s) => s.toLowerCase() === rawStatus.toLowerCase());
    if (rawStatus && !status) errors.push('invalid_status');
    value.status = status || 'Pending';
    if (value.status === 'Paid') value.paid_at = new Date().toISOString();
    return { rowNumber, value, errors };
  }

  if (type === 'attendance') {
    const studentEmail = cell(row, 'student_email', 'email').toLowerCase();
    const studentId = cell(row, 'student_id');
    if (!studentEmail && !studentId) errors.push('student_identifier_required');
    value.student_email = studentEmail || null;
    value.student_id = studentId || null;

    const date = cell(row, 'date');
    if (!validDate(date)) errors.push('invalid_date');
    else value.date = date;

    const rawStatus = cell(row, 'status');
    const status = ATTENDANCE_STATUSES.find((s) => s.toLowerCase() === rawStatus.toLowerCase());
    if (!status) errors.push('invalid_status');
    else value.status = status;
    return { rowNumber, value, errors };
  }

  if (type === 'results') {
    const studentEmail = cell(row, 'student_email', 'email').toLowerCase();
    const studentId = cell(row, 'student_id');
    if (!studentEmail && !studentId) errors.push('student_identifier_required');
    value.student_email = studentEmail || null;
    value.student_id = studentId || null;

    const subject = cell(row, 'subject');
    if (!subject) errors.push('subject_required');
    else if (subject.length > 120) errors.push('subject_too_long');
    else value.subject = subject;

    const exam = cell(row, 'exam') || 'Term 1';
    value.exam = exam.slice(0, 80);
    value.term = cell(row, 'term').slice(0, 80) || exam.slice(0, 80);

    const total = Number(cell(row, 'total') || 100);
    if (!Number.isFinite(total) || total <= 0) errors.push('invalid_total');
    else value.total = total;

    const marks = Number(cell(row, 'marks'));
    if (!Number.isFinite(marks) || marks < 0) errors.push('invalid_marks');
    else if (Number.isFinite(total) && total > 0 && marks > total) errors.push('marks_exceed_total');
    else value.marks = marks;

    const grade = cell(row, 'grade');
    if (grade.length > 4) errors.push('invalid_grade');
    else value.grade = grade || (Number.isFinite(value.marks) && Number.isFinite(value.total) ? gradeFor(value.marks, value.total) : null);
    return { rowNumber, value, errors };
  }

  errors.push('unknown_bulk_type');
  return { rowNumber, value, errors };
}
