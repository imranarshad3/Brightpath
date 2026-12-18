import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getMessagingOverview } from '@/lib/messages';
import { getExamSchedules } from '@/lib/exams';
import { getCampusAnalytics } from '@/lib/analytics';
import { getAuditLogs } from '@/lib/audit';
import { getNotificationDeliveries } from '@/lib/notifications';

// ---------------------------------------------------------------------------
// Shaping helpers
//
// Shapes used by the premium portal dashboards. This module resolves real
// Supabase rows into those shapes so the UI renders live school records.
// ---------------------------------------------------------------------------

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SECTION_LABEL = { primary: 'Primary', middle: 'Middle', secondary: 'Secondary' };
const SECTION_RANGE = {
  primary: 'Primary (PG – Class 4)',
  middle: 'Middle (Class 5 – 8)',
  secondary: 'Secondary (Class 9 – 10)',
};

const bi = (en, ur) => ({ en: en || '', ur: ur || en || '' });
const pct = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

export function dateLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]
  } ${d.getUTCFullYear()}`;
}

function monthLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function averageScore(rows) {
  if (!rows.length) return 0;
  const sum = rows.reduce(
    (acc, r) => acc + (Number(r.marks) / Number(r.total || 100)) * 100,
    0,
  );
  return Math.round(sum / rows.length);
}

function attendancePct(rows) {
  if (!rows.length) return null;
  return pct(rows.filter((r) => r.status === 'Present').length, rows.length);
}

function feeState(rows) {
  if (rows.some((f) => f.status === 'Overdue')) return 'Overdue';
  if (rows.some((f) => f.status === 'Pending')) return 'Pending';
  return 'Paid';
}

// ---------------------------------------------------------------------------
// Core directory
// ---------------------------------------------------------------------------

async function loadDirectory() {
  const db = supabaseAdmin();

  const [profilesRes, guardiansRes, classesRes, resultsRes, attendanceRes, feesRes, txRes] =
    await Promise.all([
      db.from('profiles').select('id, full_name, email, phone, role, section, class_name, clerk_user_id'),
      db.from('student_guardians').select('parent_id, student_id, relation'),
      db.from('classes').select('name, section, teacher_id'),
      db.from('results').select('id, student_id, subject, exam, term, marks, total, grade'),
      db.from('attendance').select('student_id, status'),
      db.from('fees').select('id, student_id, invoice_no, amount, due_date, status, paid_at'),
      db.from('fee_transactions').select('fee_id, method, status'),
    ]);

  const errors = [
    profilesRes.error, guardiansRes.error, classesRes.error, resultsRes.error,
    attendanceRes.error, feesRes.error, txRes.error,
  ].filter(Boolean);
  if (errors.length) throw errors[0];

  const profiles = profilesRes.data || [];
  const byId = new Map(profiles.map((p) => [p.id, p]));
  const studentsRaw = profiles.filter((p) => p.role === 'student');
  const teachersRaw = profiles.filter((p) => p.role === 'teacher');
  const parentsRaw = profiles.filter((p) => p.role === 'parent');

  const guardians = guardiansRes.data || [];
  const guardianByStudent = new Map();
  const childrenByParent = new Map();
  for (const link of guardians) {
    const parent = byId.get(link.parent_id);
    const child = byId.get(link.student_id);
    if (!parent || !child) continue;
    if (!guardianByStudent.has(child.id)) guardianByStudent.set(child.id, parent);
    if (!childrenByParent.has(parent.id)) childrenByParent.set(parent.id, []);
    childrenByParent.get(parent.id).push(child);
  }

  const classes = classesRes.data || [];
  const classByName = new Map(classes.map((c) => [c.name, c]));
  const teacherName = new Map(teachersRaw.map((t) => [t.id, t.full_name]));
  const classesByTeacher = new Map();
  for (const c of classes) {
    if (!c.teacher_id) continue;
    if (!classesByTeacher.has(c.teacher_id)) classesByTeacher.set(c.teacher_id, []);
    classesByTeacher.get(c.teacher_id).push(c);
  }

  const resultsByStudent = new Map();
  for (const r of resultsRes.data || []) {
    if (!resultsByStudent.has(r.student_id)) resultsByStudent.set(r.student_id, []);
    resultsByStudent.get(r.student_id).push(r);
  }

  const attendanceByStudent = new Map();
  for (const a of attendanceRes.data || []) {
    if (!attendanceByStudent.has(a.student_id)) attendanceByStudent.set(a.student_id, []);
    attendanceByStudent.get(a.student_id).push(a);
  }

  const feesByStudent = new Map();
  for (const f of feesRes.data || []) {
    if (!feesByStudent.has(f.student_id)) feesByStudent.set(f.student_id, []);
    feesByStudent.get(f.student_id).push(f);
  }

  const methodByFee = new Map(
    (txRes.data || []).filter((t) => t.status === 'Completed').map((t) => [t.fee_id, t.method]),
  );

  const students = studentsRaw.map((s) => {
    const rows = resultsByStudent.get(s.id) || [];
    const att = attendanceByStudent.get(s.id) || [];
    const fees = feesByStudent.get(s.id) || [];
    return {
      id: s.id,
      name: s.full_name || 'Unnamed student',
      className: s.class_name || '—',
      section: SECTION_LABEL[s.section] || 'Primary',
      sectionKey: s.section || 'primary',
      parent: guardianByStudent.get(s.id)?.full_name || '—',
      phone: s.phone || guardianByStudent.get(s.id)?.phone || '—',
      email: s.email || '',
      attendancePct: attendancePct(att),
      feeStatus: feeState(fees),
      avgMarks: averageScore(rows),
    };
  });

  const teachers = teachersRaw.map((t) => {
    const owned = classesByTeacher.get(t.id) || [];
    return {
      id: t.id,
      name: t.full_name || 'Unnamed teacher',
      subject: owned[0]?.section
        ? `${SECTION_LABEL[owned[0].section]} faculty`
        : 'Faculty',
      classes: owned.map((c) => c.name).join(', ') || '—',
      classNames: owned.map((c) => c.name),
      email: t.email || '',
      phone: t.phone || '',
      status: 'Active',
    };
  });

  const parents = parentsRaw.map((p) => {
    const kids = childrenByParent.get(p.id) || [];
    const kidFees = kids.flatMap((k) => feesByStudent.get(k.id) || []);
    return {
      id: p.id,
      name: p.full_name || 'Unnamed parent',
      phone: p.phone || kids[0]?.phone || '—',
      email: p.email || '',
      children: kids.map((k) => `${k.full_name} (${k.class_name || '—'})`),
      childIds: kids.map((k) => k.id),
      feeStatus: kidFees.length ? feeState(kidFees) : 'Paid',
    };
  });

  const fees = (feesRes.data || [])
    .map((f) => {
      const student = byId.get(f.student_id);
      const paid = f.status === 'Paid';
      return {
        id: f.id,
        invoiceNo: f.invoice_no || `INV-${f.id.slice(0, 6)}`,
        studentId: f.student_id,
        studentName: student?.full_name || 'Unknown',
        className: student?.class_name || '—',
        section: SECTION_LABEL[student?.section] || 'Primary',
        month: monthLabel(f.due_date),
        amount: f.amount,
        paidAmount: paid ? f.amount : 0,
        status: f.status,
        date: f.paid_at ? dateLabel(f.paid_at) : `Due ${dateLabel(f.due_date)}`,
        dueDate: f.due_date,
        paidAt: f.paid_at,
        method: paid ? methodByFee.get(f.id) || 'Bank Transfer' : '—',
      };
    })
    .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));

  const results = (resultsRes.data || [])
    .map((r) => {
      const student = byId.get(r.student_id);
      return {
        id: r.id,
        studentId: r.student_id,
        studentName: student?.full_name || 'Unknown',
        className: student?.class_name || '—',
        section: SECTION_LABEL[student?.section] || 'Primary',
        term: r.term || r.exam || 'Term 1',
        exam: r.exam || r.term || 'Term 1',
        subject: r.subject,
        marks: r.marks,
        total: r.total || 100,
        grade: r.grade || '—',
      };
    })
    .sort((a, b) => b.marks - a.marks);

  return {
    db,
    profiles,
    byId,
    students,
    teachers,
    parents,
    classes,
    classByName,
    teacherName,
    classesByTeacher,
    resultsByStudent,
    attendanceByStudent,
    feesByStudent,
    methodByFee,
    fees,
    results,
    guardianByStudent,
    childrenByParent,
    rawStudents: studentsRaw,
  };
}

// ---------------------------------------------------------------------------
// Shared notice mapping
// ---------------------------------------------------------------------------

async function loadNotices(db, limit = 12) {
  const { data, error } = await db
    .from('notices')
    .select('*')
    .order('pinned', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []).map((n) => ({
    id: n.id,
    category: n.category || 'General',
    categoryLabel: bi(n.category || 'General', n.category === 'exam' ? 'امتحان' : 'اعلان'),
    title: bi(n.title, n.title_ur),
    body: bi(n.body, n.body_ur),
    date: dateLabel(n.published_at),
    publishedAt: n.published_at,
    tag: n.pinned ? bi('Pinned', 'پن شدہ') : bi('', ''),
    audience: 'All',
  }));
}

async function loadAdmissions(db) {
  const { data, error } = await db
    .from('admissions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data || [];
}

// ---------------------------------------------------------------------------
// Admin portal
// ---------------------------------------------------------------------------

export async function getAdminPortal() {
  const core = await loadDirectory();
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const [notices, admissions, homework, weekAttendance] = await Promise.all([
    loadNotices(core.db),
    loadAdmissions(core.db),
    core.db
      .from('homework')
      .select('id, class_name, section, subject, title, title_ur, due_date, created_by')
      .order('due_date', { ascending: false })
      .limit(60)
      .then((r) => (r.error ? Promise.reject(r.error) : r.data || [])),
    core.db
      .from('attendance')
      .select('date, status')
      .gte('date', since.toISOString().slice(0, 10))
      .then((r) => (r.error ? Promise.reject(r.error) : r.data || [])),
  ]);

  const byDate = new Map();
  for (const row of weekAttendance) {
    if (!byDate.has(row.date)) byDate.set(row.date, { present: 0, total: 0 });
    const bucket = byDate.get(row.date);
    bucket.total += 1;
    if (row.status === 'Present') bucket.present += 1;
  }
  const weeklyAttendance = [...byDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([date, bucket]) => {
      const d = new Date(date);
      const present = Math.round((bucket.present / Math.max(1, bucket.total)) * 100);
      return {
        label: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()],
        day: d.getUTCDay(),
        primary: present,
        secondary: 100 - present,
      };
    });

  const pendingFees = core.fees.filter((f) => f.status !== 'Paid');

  const [exams, analytics, auditLogs, deliveries] = await Promise.all([
    getExamSchedules({ profile: { role: 'admin' }, db: core.db }).catch(() => []),
    getCampusAnalytics({ role: 'admin', id: null }, core.db).catch(() => null),
    getAuditLogs({ limit: 100 }).catch(() => []),
    getNotificationDeliveries({ limit: 100 }).catch(() => []),
  ]);

  return {
    students: core.students,
    teachers: core.teachers,
    parents: core.parents,
    fees: core.fees,
    notices,
    admissions,
    homework,
    weeklyAttendance,
    exams,
    analytics,
    auditLogs,
    deliveries,
    counts: {
      students: core.students.length,
      teachers: core.teachers.length,
      parents: core.parents.length,
      classes: core.classes.length,
      notices: notices.length,
      pendingFees: pendingFees.length,
      overdueFees: core.fees.filter((f) => f.status === 'Overdue').length,
      lowAttendance: core.students.filter((s) => s.attendancePct != null && s.attendancePct < 85).length,
    },
  };
}

// ---------------------------------------------------------------------------
// Principal portal
// ---------------------------------------------------------------------------

export async function getPrincipalPortal() {
  const core = await loadDirectory();
  const notices = await loadNotices(core.db, 20);

  const sectionStats = ['Primary', 'Middle', 'Secondary'].map((section) => {
    const roster = core.students.filter((s) => s.section === section);
    const withAttendance = roster.filter((s) => s.attendancePct != null);
    const avgAtt = withAttendance.length
      ? Math.round(withAttendance.reduce((sum, s) => sum + s.attendancePct, 0) / withAttendance.length)
      : null;
    const avgScore = roster.length
      ? Math.round(roster.reduce((sum, s) => sum + s.avgMarks, 0) / roster.length)
      : null;
    return { section, students: roster.length, attendance: avgAtt, average: avgScore };
  });

  const [exams, analytics, auditLogs, deliveries] = await Promise.all([
    getExamSchedules({ profile: { role: 'principal' }, db: core.db }).catch(() => []),
    getCampusAnalytics({ role: 'principal', id: null }, core.db).catch(() => null),
    getAuditLogs({ limit: 100 }).catch(() => []),
    getNotificationDeliveries({ limit: 100 }).catch(() => []),
  ]);

  return {
    students: core.students,
    teachers: core.teachers,
    results: core.results,
    notices,
    fees: core.fees,
    sectionStats,
    exams,
    analytics,
    auditLogs,
    deliveries,
  };
}

// ---------------------------------------------------------------------------
// Accountant portal
// ---------------------------------------------------------------------------

export async function getAccountantPortal() {
  const core = await loadDirectory();

  const { data: transactions, error } = await core.db
    .from('fee_transactions')
    .select('id, fee_id, student_id, amount, method, reference, status, paid_at')
    .order('paid_at', { ascending: false })
    .limit(200);
  if (error) throw error;

  const receipts = (transactions || []).map((t) => {
    const student = core.byId.get(t.student_id);
    return {
      id: t.id,
      receiptNo: t.reference || `RCPT-${t.id.slice(0, 8)}`,
      studentName: student?.full_name || 'Unknown',
      className: student?.class_name || '—',
      amount: t.amount,
      method: t.method,
      status: t.status,
      date: dateLabel(t.paid_at),
      paidAt: t.paid_at,
      feeId: t.fee_id,
    };
  });

  return {
    fees: core.fees,
    students: core.students,
    receipts,
  };
}

// ---------------------------------------------------------------------------
// Teacher portal
// ---------------------------------------------------------------------------

export async function getTeacherPortal(profile) {
  const core = await loadDirectory();

  const owned = core.classes.filter((c) => c.teacher_id === profile.id);
  const classNames = owned.map((c) => c.name);
  const nameSet = new Set(classNames);

  const roster = core.students.filter((s) => nameSet.has(s.className));
  const rosterIds = new Set(roster.map((s) => s.id));

  const results = core.results.filter((r) => rosterIds.has(r.studentId));

  const weekday = (() => {
    const day = new Date().getUTCDay();
    return day === 0 || day === 6 ? 1 : day;
  })();

  const [homeworkRes, submissionsRes, lessonsRes, slotsRes, messagingOverview, exams] = await Promise.all([
    classNames.length
      ? core.db
          .from('homework')
          .select('id, class_name, section, subject, title, title_ur, due_date, created_by, teacher_id')
          .in('class_name', classNames)
          .order('due_date', { ascending: true })
      : Promise.resolve({ data: [] }),
    rosterIds.size
      ? core.db
          .from('homework_submissions')
          .select('id, homework_id, student_id, status, stars, updated_at')
          .in('student_id', [...rosterIds])
      : Promise.resolve({ data: [] }),
    core.db
      .from('lessons')
      .select('id, title, title_ur, duration_min, course_id, position')
      .order('position', { ascending: true })
      .limit(40),
    core.db
      .from('timetable_slots')
      .select('start_time, end_time, subject, class_name, room, section')
      .eq('teacher_id', profile.id)
      .eq('day', weekday)
      .order('start_time', { ascending: true }),
    getMessagingOverview(profile, core.db),
    getExamSchedules({ profile, db: core.db }),
  ]);

  if (homeworkRes.error) throw homeworkRes.error;
  if (submissionsRes.error) throw submissionsRes.error;
  if (lessonsRes.error) throw lessonsRes.error;
  if (slotsRes.error) throw slotsRes.error;

  const homeworkIds = (homeworkRes.data || []).map((h) => h.id);
  const homeworkById = new Map((homeworkRes.data || []).map((h) => [h.id, h]));
  const rosterName = new Map(roster.map((s) => [s.id, s.name]));
  let uploads = [];
  if (homeworkIds.length && rosterIds.size) {
    const { data } = await core.db
      .from('file_uploads')
      .select('id, homework_id, student_id, file_name, file_path, created_at')
      .in('homework_id', homeworkIds)
      .in('student_id', [...rosterIds])
      .order('created_at', { ascending: false });
    uploads = data || [];
  }
  const uploadByKey = new Map();
  for (const upload of uploads) {
    const key = `${upload.homework_id}:${upload.student_id}`;
    if (!uploadByKey.has(key)) uploadByKey.set(key, upload);
  }
  let attachmentRows = [];
  if (homeworkIds.length) {
    const { data } = await core.db
      .from('homework_attachments')
      .select('*')
      .in('homework_id', homeworkIds)
      .order('created_at', { ascending: true });
    attachmentRows = data || [];
  }
  const attachmentsByHomework = new Map();
  for (const att of attachmentRows) {
    if (!attachmentsByHomework.has(att.homework_id)) attachmentsByHomework.set(att.homework_id, []);
    attachmentsByHomework.get(att.homework_id).push({
      id: att.id,
      fileName: att.file_name,
      fileSize: att.file_size,
      mimeType: att.mime_type,
      downloadUrl: `/api/homework/attachments/download?path=${encodeURIComponent(att.file_path)}`,
    });
  }
  const submissionsByHomework = new Map();
  for (const sub of submissionsRes.data || []) {
    if (!submissionsByHomework.has(sub.homework_id)) submissionsByHomework.set(sub.homework_id, []);
    const upload = uploadByKey.get(`${sub.homework_id}:${sub.student_id}`);
    submissionsByHomework.get(sub.homework_id).push({
      id: sub.id,
      studentId: sub.student_id,
      studentName: rosterName.get(sub.student_id) || 'Student',
      status: sub.status,
      stars: sub.stars || 0,
      updatedAt: sub.updated_at || null,
      file: upload
        ? {
            fileName: upload.file_name,
            filePath: upload.file_path,
            downloadUrl: `/api/files/download?path=${encodeURIComponent(upload.file_path)}`,
          }
        : null,
    });
  }

  const todaySchedule = (slotsRes.data || []).map((slot) => {
    const [hourRaw, minute] = String(slot.start_time).split(':');
    const hour = Number(hourRaw);
    return {
      time: `${String(hour % 12 || 12).padStart(2, '0')}:${minute}`,
      timeLabel: hour < 12 ? 'AM' : 'PM',
      title: `${slot.subject} · ${slot.class_name}`,
      subject: slot.subject,
      className: slot.class_name,
      section: SECTION_LABEL[String(slot.section || '').toLowerCase()] || 'Primary',
      room: slot.room || '—',
    };
  });

  const submittedByHomework = new Set(
    (submissionsRes.data || []).filter((s) => s.status === 'Submitted').map((s) => s.homework_id),
  );

  const homework = (homeworkRes.data || []).map((h) => {
    const submissions = submissionsByHomework.get(h.id) || [];
    return {
      id: h.id,
      section: h.section,
      className: h.class_name,
      subject: h.subject,
      title: bi(h.title, h.title_ur),
      due: dateLabel(h.due_date),
      dueDate: h.due_date,
      status: submittedByHomework.has(h.id) ? 'Submitted' : 'Pending',
      createdBy: h.created_by,
      teacherId: h.teacher_id,
      submissions,
      submittedCount: submissions.filter((s) => s.status === 'Submitted').length,
      attachments: attachmentsByHomework.get(h.id) || [],
    };
  });

  const { data: courses } = await core.db.from('courses').select('id, section, subject, title');
  const courseById = new Map((courses || []).map((c) => [c.id, c]));

  const lectures = (lessonsRes.data || [])
    .map((l) => {
      const course = courseById.get(l.course_id);
      return {
        id: l.id,
        level: SECTION_LABEL[String(course?.section || '').toLowerCase()] || 'Middle',
        subject: course?.subject || course?.title || 'Lesson',
        title: bi(l.title, l.title_ur),
        duration: l.duration_min ? `${l.duration_min} min` : '—',
        teacher: profile.full_name || 'Faculty',
      };
    })
    .filter((l) => owned.some((c) => SECTION_LABEL[c.section] === l.level));

  const attendance = rosterIds.size
    ? core.students
        .filter((s) => rosterIds.has(s.id))
        .map((s) => ({ id: s.id, name: s.name, className: s.className, section: s.section, attendancePct: s.attendancePct }))
    : [];

  const messaging = messagingOverview || { messages: [], threads: [] };
  const messages = messaging.messages || [];

  const contactMap = new Map();
  for (const student of roster) {
    const rawStudent = core.rawStudents.find((r) => r.id === student.id);
    const guardian = rawStudent ? core.guardianByStudent.get(rawStudent.id) : null;
    if (!guardian) continue;
    if (!contactMap.has(guardian.id)) {
      contactMap.set(guardian.id, {
        id: guardian.id,
        name: guardian.full_name || 'Parent',
        email: guardian.email || null,
        children: [],
      });
    }
    contactMap.get(guardian.id).children.push({
      id: student.id,
      name: student.name,
      className: student.className,
    });
  }
  const parentContacts = [...contactMap.values()];

  return {
    teacher: {
      id: profile.id,
      name: profile.full_name,
      classes: owned.map((c) => c.name),
      section: owned[0]?.section || null,
    },
    students: roster,
    homework,
    results,
    lectures,
    attendance,
    todaySchedule,
    messages,
    threads: messaging.threads || [],
    parentContacts,
    exams,
    classes: owned.map((c) => ({
      name: c.name,
      section: SECTION_LABEL[c.section] || 'Primary',
      sectionRange: SECTION_RANGE[c.section] || '',
      students: roster.filter((s) => s.className === c.name).length,
      attendance: (() => {
        const rows = roster.filter((s) => s.className === c.name && s.attendancePct != null);
        return rows.length
          ? Math.round(rows.reduce((sum, s) => sum + s.attendancePct, 0) / rows.length)
          : null;
      })(),
    })),
  };
}

// ---------------------------------------------------------------------------
// Role-scoped academic records
// ---------------------------------------------------------------------------

async function scopedStudentIds(core, profile) {
  if (profile.role === 'student') return new Set([profile.id]);

  if (profile.role === 'parent') {
    return new Set(
      (core.childrenByParent.get(profile.id) || []).map((child) => child.id),
    );
  }

  if (profile.role === 'teacher') {
    const owned = core.classes.filter((c) => c.teacher_id === profile.id).map((c) => c.name);
    const names = new Set(owned);
    return new Set(core.students.filter((s) => names.has(s.className)).map((s) => s.id));
  }

  return null; // admin / principal / accountant see the whole campus
}

export async function getScopedResults(profile) {
  const core = await loadDirectory();
  const ids = await scopedStudentIds(core, profile);

  const rows = ids ? core.results.filter((r) => ids.has(r.studentId)) : core.results;
  const students = ids ? core.students.filter((s) => ids.has(s.id)) : core.students;

  const average = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + (Number(r.marks) / Number(r.total || 100)) * 100, 0) / rows.length)
    : 0;

  return {
    rows,
    students,
    average,
    scope: profile.role,
    canFilter: profile.role !== 'student',
  };
}

export async function getScopedFees(profile) {
  const core = await loadDirectory();
  const ids = await scopedStudentIds(core, profile);

  const fees = ids ? core.fees.filter((f) => ids.has(f.studentId)) : core.fees;
  const students = ids ? core.students.filter((s) => ids.has(s.id)) : core.students;

  const billed = fees.reduce((sum, f) => sum + f.amount, 0);
  const collected = fees.reduce((sum, f) => sum + f.paidAmount, 0);

  return {
    fees,
    students,
    billed,
    collected,
    pending: billed - collected,
    scope: profile.role,
    canPay: true,
  };
}
