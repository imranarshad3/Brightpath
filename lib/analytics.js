import 'server-only';
import { sectionLabel } from './auth';
import { supabaseAdmin } from './supabase/admin';

const SECTIONS = ['Primary', 'Middle', 'Secondary'];

const round = (value) => Math.round(Number(value) || 0);

function pct(part, total) {
  return total > 0 ? Math.round((part / total) * 100) : null;
}

function scorePct(row) {
  const total = Number(row.total) || 100;
  const marks = Number(row.marks);
  if (!Number.isFinite(marks) || total <= 0) return null;
  return (marks / total) * 100;
}

function gradeBand(score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

const average = (values) => {
  const list = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!list.length) return null;
  return round(list.reduce((sum, v) => sum + v, 0) / list.length);
};

const bi = (en, ur) => ({ en: en || '', ur: ur || en || '' });

function shapeExam(row) {
  return {
    id: row.id,
    examName: bi(row.exam_name, row.exam_name_ur),
    subject: bi(row.subject, row.subject_ur),
    section: row.section || 'All',
    className: row.class_name || null,
    examDate: row.exam_date,
    startTime: row.start_time ? String(row.start_time).slice(0, 5) : null,
    endTime: row.end_time ? String(row.end_time).slice(0, 5) : null,
    room: row.room || null,
  };
}

/**
 * Role-scoped campus analytics computed from live school tables. No sample or
 * fabricated numbers: empty tables produce `null` percentages rather than 0%.
 */
export async function getCampusAnalytics(profile, db = null) {
  const client = db || supabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);

  const [
    profilesRes,
    classesRes,
    attendanceRes,
    resultsRes,
    feesRes,
    txRes,
    homeworkRes,
    submissionsRes,
    examsRes,
  ] = await Promise.all([
    client.from('profiles').select('id, role, section, class_name'),
    client.from('classes').select('id, name, section, teacher_id'),
    client.from('attendance').select('student_id, status, date'),
    client.from('results').select('id, student_id, subject, term, exam, marks, total, grade'),
    client.from('fees').select('id, student_id, invoice_no, amount, status, due_date, paid_at'),
    client.from('fee_transactions').select('id, fee_id, amount, method, status, paid_at'),
    client.from('homework').select('id, section, class_name, due_date'),
    client.from('homework_submissions').select('id, homework_id, student_id, status'),
    client.from('exam_schedules').select('*').order('exam_date', { ascending: true }),
  ]);

  for (const res of [
    profilesRes,
    classesRes,
    attendanceRes,
    resultsRes,
    feesRes,
    txRes,
    homeworkRes,
    submissionsRes,
    examsRes,
  ]) {
    if (res?.error) throw res.error;
  }

  const profiles = profilesRes.data || [];
  const classes = classesRes.data || [];
  const attendance = attendanceRes.data || [];
  const results = resultsRes.data || [];
  const fees = feesRes.data || [];
  const transactions = txRes.data || [];
  const homework = homeworkRes.data || [];
  const submissions = submissionsRes.data || [];
  const exams = examsRes.data || [];

  const studentById = new Map(
    profiles.filter((p) => p.role === 'student').map((p) => [p.id, p])
  );
  const sectionForStudent = (studentId) => {
    const student = studentById.get(studentId);
    return student ? sectionLabel(student.section) : null;
  };

  // ---- Attendance --------------------------------------------------------
  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const attendanceOverall = pct(presentCount, attendance.length);
  const attendanceBySection = SECTIONS.map((section) => {
    const rows = attendance.filter((a) => sectionForStudent(a.student_id) === section);
    const present = rows.filter((a) => a.status === 'Present').length;
    return {
      section,
      records: rows.length,
      present,
      pct: pct(present, rows.length),
    };
  });
  const trendMap = new Map();
  for (const row of attendance) {
    if (!row.date) continue;
    if (!trendMap.has(row.date)) trendMap.set(row.date, { total: 0, present: 0 });
    const bucket = trendMap.get(row.date);
    bucket.total += 1;
    if (row.status === 'Present') bucket.present += 1;
  }
  const attendanceTrend = [...trendMap.entries()]
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
    .slice(-14)
    .map(([date, bucket]) => ({
      date,
      total: bucket.total,
      present: bucket.present,
      pct: pct(bucket.present, bucket.total),
    }));

  // ---- Results -----------------------------------------------------------
  const resultScores = results.map(scorePct).filter((v) => v != null);
  const resultsAverage = average(resultScores);
  const resultsBySection = SECTIONS.map((section) => {
    const rows = results.filter((r) => sectionForStudent(r.student_id) === section);
    return {
      section,
      records: rows.length,
      average: average(rows.map(scorePct)),
    };
  });
  const gradeDistribution = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const score of resultScores) gradeDistribution[gradeBand(score)] += 1;
  const subjectMap = new Map();
  for (const row of results) {
    const subject = row.subject || 'Unspecified';
    if (!subjectMap.has(subject)) subjectMap.set(subject, []);
    const score = scorePct(row);
    if (score != null) subjectMap.get(subject).push(score);
  }
  const subjects = [...subjectMap.entries()]
    .map(([subject, scores]) => ({
      subject,
      records: scores.length,
      average: average(scores),
    }))
    .sort((a, b) => (b.average ?? -1) - (a.average ?? -1));

  // ---- Fees --------------------------------------------------------------
  const billed = round(fees.reduce((sum, f) => sum + Number(f.amount || 0), 0));
  const collected = round(
    fees.reduce((sum, f) => sum + (f.status === 'Paid' ? Number(f.amount || 0) : 0), 0)
  );
  const outstanding = Math.max(0, billed - collected);
  const resultsByFeeSection = SECTIONS.map((section) => {
    const rows = fees.filter((f) => sectionForStudent(f.student_id) === section);
    const sectionBilled = round(rows.reduce((sum, f) => sum + Number(f.amount || 0), 0));
    const sectionCollected = round(
      rows.reduce((sum, f) => sum + (f.status === 'Paid' ? Number(f.amount || 0) : 0), 0)
    );
    return {
      section,
      invoices: rows.length,
      billed: sectionBilled,
      collected: sectionCollected,
      outstanding: Math.max(0, sectionBilled - sectionCollected),
      collectionRate: billed > 0 ? pct(sectionCollected, sectionBilled) : null,
    };
  });
  const methodMap = new Map();
  for (const tx of transactions) {
    if (tx.status !== 'Completed') continue;
    const method = tx.method || 'Other';
    methodMap.set(method, round((methodMap.get(method) || 0) + Number(tx.amount || 0)));
  }
  const byMethod = [...methodMap.entries()]
    .map(([method, amount]) => ({ method, amount }))
    .sort((a, b) => b.amount - a.amount);

  // ---- Homework ----------------------------------------------------------
  const submitted = submissions.filter((s) => s.status === 'Submitted').length;
  const pending = submissions.length - submitted;
  const homeworkCompletion = pct(submitted, submissions.length);

  // ---- Upcoming exams ----------------------------------------------------
  const upcomingExams = exams
    .filter((e) => e.exam_date && String(e.exam_date) >= today)
    .slice(0, 8)
    .map(shapeExam);

  // ---- Recent audit trail (leadership only) ------------------------------
  let recentActivity = [];
  if (profile?.role === 'admin' || profile?.role === 'principal') {
    const { data: auditRows, error: auditError } = await client
      .from('audit_logs')
      .select('id, actor_id, actor_role, action, entity_type, entity_id, summary, created_at')
      .order('created_at', { ascending: false })
      .limit(8);
    if (!auditError && Array.isArray(auditRows)) recentActivity = auditRows;
  }

  return {
    generatedAt: new Date().toISOString(),
    scope: profile?.role || 'admin',
    totals: {
      students: studentById.size,
      teachers: profiles.filter((p) => p.role === 'teacher').length,
      parents: profiles.filter((p) => p.role === 'parent').length,
      classes: classes.length,
      attendancePct: attendanceOverall,
      averageScore: resultsAverage,
      billed,
      collected,
      outstanding,
      collectionRate: billed > 0 ? pct(collected, billed) : null,
      homeworkCompletion,
    },
    attendance: {
      overallPct: attendanceOverall,
      records: attendance.length,
      bySection: attendanceBySection,
      trend: attendanceTrend,
    },
    results: {
      average: resultsAverage,
      records: results.length,
      bySection: resultsBySection,
      gradeDistribution,
      subjects,
    },
    fees: {
      billed,
      collected,
      outstanding,
      collectionRate: billed > 0 ? pct(collected, billed) : null,
      invoices: fees.length,
      paidInvoices: fees.filter((f) => f.status === 'Paid').length,
      overdueInvoices: fees.filter((f) => f.status === 'Overdue').length,
      bySection: resultsByFeeSection,
      byMethod,
    },
    homework: {
      assignments: homework.length,
      submitted,
      pending,
      completionRate: homeworkCompletion,
    },
    upcomingExams,
    recentActivity,
  };
}
