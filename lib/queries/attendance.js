import 'server-only';
import { sectionLabel } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

const SECTION_LABEL = { primary: 'Primary', middle: 'Middle', secondary: 'Secondary' };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dayLabel(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : DAYS[d.getUTCDay()];
}

function dateLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]
  } ${d.getUTCFullYear()}`;
}

function todayIso() {
  const now = new Date();
  const day = now.getUTCDay();
  const target = new Date(now);
  if (day === 0) target.setUTCDate(target.getUTCDate() - 2);
  if (day === 6) target.setUTCDate(target.getUTCDate() - 1);
  return target.toISOString().slice(0, 10);
}

/**
 * Roster a teacher (or admin) marks attendance for, plus whatever is already
 * recorded for the given day.
 */
export async function getAttendanceRegister(profile, date) {
  const db = supabaseAdmin();
  const targetDate = date || todayIso();

  const classesRes = await db.from('classes').select('name, section, teacher_id');
  if (classesRes.error) throw classesRes.error;

  const allClasses = classesRes.data || [];
  const owned = profile.role === 'teacher'
    ? allClasses.filter((c) => c.teacher_id === profile.id)
    : allClasses;
  const ownedNames = new Set(owned.map((c) => c.name));

  let studentsQuery = db
    .from('profiles')
    .select('id, full_name, class_name, section')
    .eq('role', 'student')
    .order('full_name');
  if (profile.role === 'teacher') {
    if (ownedNames.size === 0) {
      return { date: targetDate, students: [], records: {}, sections: [], classes: [] };
    }
    studentsQuery = studentsQuery.in('class_name', [...ownedNames]);
  }

  const [studentsRes, recordsRes] = await Promise.all([
    studentsQuery,
    db.from('attendance').select('student_id, status').eq('date', targetDate),
  ]);
  if (studentsRes.error) throw studentsRes.error;
  if (recordsRes.error) throw recordsRes.error;

  const students = (studentsRes.data || []).map((s) => ({
    id: s.id,
    name: s.full_name,
    className: s.class_name || '—',
    section: SECTION_LABEL[s.section] || 'Primary',
  }));

  const visible = new Set(students.map((s) => s.id));
  const records = {};
  for (const row of recordsRes.data || []) {
    if (visible.has(row.student_id)) {
      records[row.student_id] = row.status === 'Present' ? 'P' : row.status === 'Absent' ? 'A' : 'L';
    }
  }

  return {
    date: targetDate,
    students,
    records,
    sections: [...new Set(students.map((s) => s.section))].sort(),
    classes: [...new Set(students.map((s) => s.className))].sort(),
  };
}

/**
 * A student's own attendance log and rates.
 */
export async function getStudentAttendance(profile) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('attendance')
    .select('date, status')
    .eq('student_id', profile.id)
    .order('date', { ascending: false });
  if (error) throw error;

  const rows = data || [];
  const count = (status) => rows.filter((r) => r.status === status).length;
  const present = count('Present');
  const late = count('Late');
  const absent = count('Absent');
  const leave = count('Leave');

  return {
    percentage: rows.length ? Math.round(((present + late) / rows.length) * 100) : null,
    present,
    late,
    absent,
    leave,
    total: rows.length,
    section: sectionLabel(profile.section),
    className: profile.class_name || '—',
    log: rows.slice(0, 20).map((r) => ({
      id: r.date,
      date: dateLabel(r.date),
      dateIso: r.date,
      day: dayLabel(r.date),
      status: r.status,
      remarks:
        r.status === 'Late'
          ? 'Arrived after morning assembly'
          : r.status === 'Leave'
            ? 'Approved leave'
            : r.status === 'Absent'
              ? 'Marked absent by class teacher'
              : 'Full day attended',
    })),
  };
}
