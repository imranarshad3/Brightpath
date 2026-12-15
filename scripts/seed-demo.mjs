#!/usr/bin/env node
/**
 * Seeds a believable demo school into Supabase.
 *
 * Everything the portals show resolves to these rows, so the dashboards are
 * real queries over real data rather than numbers baked into React.
 *
 *   npm run seed
 *
 * Re-running is safe: seeded people are matched on their `clerk_user_id`
 * (`seed:*`), and their academic rows are replaced wholesale each run. Clerk
 * accounts and anything you created by hand are never touched.
 */
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const env = Object.fromEntries(
  fs
    .readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => {
      const i = line.indexOf('=');
      return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^"|"$/g, '')];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const STAFF = [
  { key: 'admin', role: 'admin', name: 'Imran Rashad', email: 'admin@brightpath.edu.pk' },
  { key: 'principal', role: 'principal', name: 'Sadaf Noor', email: 'principal@brightpath.edu.pk' },
  { key: 'accountant', role: 'accountant', name: 'Faisal Mehmood', email: 'accounts@brightpath.edu.pk' },
  { key: 't-hina', role: 'teacher', name: 'Hina Tariq', email: 'hina.tariq@brightpath.edu.pk' },
  { key: 't-sana', role: 'teacher', name: 'Sana Iqbal', email: 'sana.iqbal@brightpath.edu.pk' },
  { key: 't-bilal', role: 'teacher', name: 'Bilal Ahmed', email: 'bilal.ahmed@brightpath.edu.pk' },
  { key: 't-ayesha', role: 'teacher', name: 'Ayesha Siddiqui', email: 'ayesha.s@brightpath.edu.pk' },
  { key: 't-usman', role: 'teacher', name: 'Usman Farooq', email: 'usman.farooq@brightpath.edu.pk' },
  { key: 't-tariq', role: 'teacher', name: 'Tariq Jamil', email: 'tariq.jamil@brightpath.edu.pk' },
  { key: 't-nadia', role: 'teacher', name: 'Nadia Hussain', email: 'nadia.hussain@brightpath.edu.pk' },
  { key: 't-kamran', role: 'teacher', name: 'Kamran Malik', email: 'kamran.malik@brightpath.edu.pk' },
];

const PARENTS = [
  'Rashid Ali', 'Fatima Bibi', 'Naveed Anjum', 'Shazia Khan', 'Adnan Sheikh',
  'Uzma Aslam', 'Imtiaz Baig', 'Rabia Noor', 'Sohail Akhtar', 'Nadia Rehman',
  'Javed Iqbal', 'Mehwish Yousaf',
];

const CLASSES = [
  { name: 'Play Group', section: 'primary', teacher: 't-hina' },
  { name: 'Class 1-A', section: 'primary', teacher: 't-sana' },
  { name: 'Class 4-A', section: 'primary', teacher: 't-hina' },
  { name: 'Class 5-B', section: 'middle', teacher: 't-bilal' },
  { name: 'Class 7-A', section: 'middle', teacher: 't-ayesha' },
  { name: 'Class 8-B', section: 'middle', teacher: 't-usman' },
  { name: 'Class 9-A', section: 'secondary', teacher: 't-tariq' },
  { name: 'Class 10-A', section: 'secondary', teacher: 't-nadia' },
];

const STUDENTS = [
  ['Ayesha Khan', 'Play Group'], ['Hassan Raza', 'Play Group'], ['Zoya Malik', 'Play Group'], ['Bilal Shah', 'Play Group'],
  ['Maryam Noor', 'Class 1-A'], ['Ali Hamza', 'Class 1-A'], ['Fatima Zahra', 'Class 1-A'], ['Ahmad Ali', 'Class 1-A'],
  ['Hamza Sheikh', 'Class 4-A'], ['Sara Khan', 'Class 4-A'], ['Usman Tariq', 'Class 4-A'], ['Hira Aslam', 'Class 4-A'],
  ['Zainab Bibi', 'Class 4-A'],
  ['Abdullah Yousaf', 'Class 5-B'], ['Mahnoor Fatima', 'Class 5-B'], ['Ibrahim Khan', 'Class 5-B'], ['Amna Riaz', 'Class 5-B'],
  ['Sara Ahmed', 'Class 7-A'], ['Talha Munir', 'Class 7-A'], ['Iqra Shahzad', 'Class 7-A'], ['Hammad Ali', 'Class 7-A'],
  ['Noor ul Ain', 'Class 8-B'], ['Saad Anwar', 'Class 8-B'], ['Rida Batool', 'Class 8-B'], ['Kashif Mehmood', 'Class 8-B'],
  ['Ahmed Raza', 'Class 9-A'], ['Areeba Nadeem', 'Class 9-A'], ['Shahzaib Khan', 'Class 9-A'], ['Mehak Fatima', 'Class 9-A'],
  ['Zain Abbas', 'Class 10-A'], ['Laiba Asif', 'Class 10-A'], ['Haris Nadeem', 'Class 10-A'], ['Sana Javed', 'Class 10-A'],
];

const TEACHER_NAMES = new Map(STAFF.filter((s) => s.role === 'teacher').map((s) => [s.key, s.name]));

const SUBJECTS_BY_SECTION = {
  primary: ['English', 'Mathematics', 'Science', 'Urdu', 'Islamiat'],
  middle: ['English', 'Mathematics', 'Science', 'Computer', 'Urdu', 'Islamiat'],
  secondary: ['English', 'Mathematics', 'Physics', 'Chemistry', 'Computer', 'Urdu'],
};

// Deterministic pseudo-random so two runs produce the same school.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

const rand = rng(20261215);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => Math.floor(min + rand() * (max - min + 1));

function grade(marks) {
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  return 'E';
}

function isoDay(offset) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function main() {
  console.log('→ people');

  const people = [
    ...STAFF.map((s) => ({
      clerk_user_id: `seed:staff:${s.key}`,
      role: s.role,
      full_name: s.name,
      email: s.email,
      section: null,
      class_name: null,
    })),
    ...PARENTS.map((name, i) => ({
      clerk_user_id: `seed:parent:${i + 1}`,
      role: 'parent',
      full_name: name,
      email: `parent${i + 1}@example.com`,
      section: null,
      class_name: null,
    })),
    ...STUDENTS.map(([name, className], i) => {
      const cls = CLASSES.find((c) => c.name === className);
      return {
        clerk_user_id: `seed:student:${i + 1}`,
        role: 'student',
        full_name: name,
        email: `${slug(name)}.${i + 1}@example.com`,
        section: cls.section,
        class_name: className,
      };
    }),
  ];

  const { data: upserted, error: peopleError } = await db
    .from('profiles')
    .upsert(people, { onConflict: 'clerk_user_id' })
    .select('id, clerk_user_id, role, full_name, class_name, section');
  if (peopleError) throw peopleError;

  const byClerk = new Map(upserted.map((p) => [p.clerk_user_id, p]));
  const staff = (k) => byClerk.get(`seed:staff:${k}`);
  const students = upserted.filter((p) => p.clerk_user_id.startsWith('seed:student:'));
  const parents = upserted.filter((p) => p.clerk_user_id.startsWith('seed:parent:'));
  const studentIds = students.map((s) => s.id);

  // Classes + class teachers -------------------------------------------------
  console.log('→ classes');
  const classRows = CLASSES.map((c) => ({
    name: c.name,
    section: c.section,
    teacher_id: staff(c.teacher).id,
  }));
  const { error: classError } = await db.from('classes').upsert(classRows, { onConflict: 'name,section' });
  if (classError) throw classError;

  // Guardians ---------------------------------------------------------------
  console.log('→ guardians');
  const guardianRows = [];
  students.forEach((student, i) => {
    const parent = parents[i % parents.length];
    guardianRows.push({ parent_id: parent.id, student_id: student.id, relation: i % 3 === 0 ? 'Father' : 'Mother' });
    // A few families have two children in the school.
    if (i % 5 === 0) {
      guardianRows.push({ parent_id: parents[(i + 1) % parents.length].id, student_id: student.id, relation: 'Guardian' });
    }
  });
  const { error: guardianError } = await db
    .from('student_guardians')
    .upsert(guardianRows, { onConflict: 'parent_id,student_id' });
  if (guardianError) throw guardianError;

  // Replace the seeded academic rows ---------------------------------------
  console.log('→ clearing previous seed rows');
  await Promise.all([
    db.from('results').delete().in('student_id', studentIds),
    db.from('attendance').delete().in('student_id', studentIds),
    db.from('fees').delete().in('student_id', studentIds),
    db.from('fee_transactions').delete().in('student_id', studentIds),
    db.from('enrollments').delete().in('student_id', studentIds),
  ]);

  const { data: seededTeachers } = await db
    .from('profiles')
    .select('id')
    .like('clerk_user_id', 'seed:staff:t-%');
  await db.from('homework').delete().in('teacher_id', (seededTeachers || []).map((t) => t.id));

  // Homework ---------------------------------------------------------------
  console.log('→ homework');
  const homeworkRows = [];
  for (const cls of CLASSES) {
    const teacher = staff(cls.teacher);
    const subjects = SUBJECTS_BY_SECTION[cls.section];
    subjects.slice(0, 3).forEach((subject, idx) => {
      homeworkRows.push({
        class_name: cls.name,
        section: cls.section[0].toUpperCase() + cls.section.slice(1),
        subject,
        title:
          idx === 0
            ? `Chapter ${between(2, 6)} practice questions — ${subject}`
            : idx === 1
              ? `${subject} worksheet and reading notes`
              : `Weekly ${subject} revision task`,
        title_ur: `${subject} — ہفتہ وار مشق`,
        due_date: isoDay(-between(1, 6)),
        created_by: teacher.full_name,
        teacher_id: teacher.id,
      });
    });
  }
  const { error: homeworkError } = await db.from('homework').insert(homeworkRows);
  if (homeworkError) throw homeworkError;

  // Results ----------------------------------------------------------------
  console.log('→ results');
  const resultRows = [];
  for (const student of students) {
    const base = between(62, 94);
    for (const subject of SUBJECTS_BY_SECTION[student.section]) {
      const marks = Math.min(100, Math.max(40, base + between(-9, 8)));
      resultRows.push({
        student_id: student.id,
        subject,
        exam: 'Mid Term',
        term: 'Term 1',
        marks,
        total: 100,
        grade: grade(marks),
      });
    }
  }
  const { error: resultError } = await db.from('results').insert(resultRows);
  if (resultError) throw resultError;

  // Attendance -------------------------------------------------------------
  console.log('→ attendance');
  const attendanceRows = [];
  for (const student of students) {
    for (let i = 1; i <= 30; i += 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const weekday = d.getDay();
      if (weekday === 0 || weekday === 6) continue;
      const roll = rand();
      const status = roll > 0.94 ? 'Absent' : roll > 0.88 ? 'Late' : roll > 0.86 ? 'Leave' : 'Present';
      attendanceRows.push({ student_id: student.id, date: isoDay(i), status });
    }
  }
  const { error: attendanceError } = await db.from('attendance').insert(attendanceRows);
  if (attendanceError) throw attendanceError;

  // Fees -------------------------------------------------------------------
  console.log('→ fees');
  const feeBySection = { primary: 12500, middle: 15500, secondary: 18500 };
  const feeRows = [];
  const studentFeePlan = new Map();
  students.forEach((student, i) => {
    const amount = feeBySection[student.section] || 12500;
    const plan = [
      { invoice_no: `INV-2027-${String(i + 1).padStart(3, '0')}A`, offset: 62, status: 'Paid' },
      { invoice_no: `INV-2027-${String(i + 1).padStart(3, '0')}B`, offset: 31, status: 'Paid' },
      {
        invoice_no: `INV-2027-${String(i + 1).padStart(3, '0')}C`,
        offset: -12,
        status: rand() > 0.72 ? 'Overdue' : 'Pending',
      },
    ];
    studentFeePlan.set(student.id, plan);
    for (const invoice of plan) {
      feeRows.push({
        student_id: student.id,
        invoice_no: invoice.invoice_no,
        amount,
        due_date: isoDay(invoice.offset),
        status: invoice.status,
        paid_at: invoice.status === 'Paid' ? new Date(Date.now() - invoice.offset * 864e5).toISOString() : null,
      });
    }
  });
  const { data: insertedFees, error: feeError } = await db.from('fees').insert(feeRows).select('id, student_id, invoice_no, amount, status, paid_at');
  if (feeError) throw feeError;

  const transactionRows = (insertedFees || [])
    .filter((f) => f.status === 'Paid')
    .map((f, i) => ({
      fee_id: f.id,
      student_id: f.student_id,
      amount: f.amount,
      method: i % 4 === 0 ? 'Bank Transfer' : i % 3 === 0 ? 'Card' : 'Cash',
      reference: `RCPT-${f.invoice_no}`,
      status: 'Completed',
      paid_at: f.paid_at || new Date().toISOString(),
    }));
  if (transactionRows.length) {
    const { error: txError } = await db.from('fee_transactions').insert(transactionRows);
    if (txError) throw txError;
  }

  // Enrollments ------------------------------------------------------------
  console.log('→ enrollments');
  const { data: courses } = await db.from('courses').select('id, section');
  const enrollRows = [];
  for (const student of students) {
    const pool = (courses || []).filter((c) => c.section === student.section).slice(0, 3);
    for (const course of pool) {
      enrollRows.push({ student_id: student.id, course_id: course.id, progress: between(35, 95) });
    }
  }
  if (enrollRows.length) {
    const { error: enrollError } = await db
      .from('enrollments')
      .upsert(enrollRows, { onConflict: 'student_id,course_id' });
    if (enrollError) throw enrollError;
  }

  // Timetable --------------------------------------------------------------
  console.log('→ timetable');
  await db.from('timetable_slots').delete().in('class_name', CLASSES.map((c) => c.name));
  const slots = [
    ['08:00', '08:45'],
    ['08:45', '09:30'],
    ['09:30', '10:15'],
    ['10:45', '11:30'],
    ['11:30', '12:15'],
    ['12:15', '13:00'],
  ];
  const timetableRows = [];
  for (const cls of CLASSES) {
    const subjects = SUBJECTS_BY_SECTION[cls.section];
    for (let day = 1; day <= 5; day += 1) {
      slots.forEach(([start, end], idx) => {
        timetableRows.push({
          class_name: cls.name,
          section: cls.section[0].toUpperCase() + cls.section.slice(1),
          day,
          start_time: start,
          end_time: end,
          subject: idx === 3 && day % 2 === 0 ? 'Games' : subjects[(day + idx) % subjects.length],
          teacher_id: staff(cls.teacher).id,
          room: `Room ${100 + Number(String(CLASSES.indexOf(cls) + 1))}`,
        });
      });
    }
  }
  const { error: timetableError } = await db.from('timetable_slots').insert(timetableRows);
  if (timetableError) throw timetableError;

  console.log('\n✓ demo school seeded');
  console.log(`  staff ${STAFF.length} · parents ${parents.length} · students ${students.length}`);
  console.log(`  homework ${homeworkRows.length} · results ${resultRows.length} · attendance ${attendanceRows.length}`);
  console.log(`  fees ${feeRows.length} · receipts ${transactionRows.length} · timetable ${timetableRows.length}`);
}

main().catch((err) => {
  console.error('seed failed:', err.message || err);
  process.exit(1);
});
