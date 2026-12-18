import 'server-only';
import { sectionLabel } from './auth';
import { supabaseAdmin } from './supabase/admin';

export const EXAM_SECTIONS = ['Primary', 'Middle', 'Secondary', 'All'];

const normalizeSection = (value) => {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw || raw === 'all') return 'All';
  if (raw.startsWith('prim')) return 'Primary';
  if (raw.startsWith('mid')) return 'Middle';
  if (raw.startsWith('sec')) return 'Secondary';
  return null;
};

const bi = (en, ur) => ({ en: en || '', ur: ur || en || '' });
const pad2 = (value) => String(value).slice(0, 5);

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Shape a database row for portals and the REST API. */
export function shapeExam(row) {
  if (!row) return null;
  return {
    id: row.id,
    examName: bi(row.exam_name, row.exam_name_ur),
    examNameRaw: row.exam_name,
    subject: bi(row.subject, row.subject_ur),
    subjectRaw: row.subject,
    section: row.section || 'All',
    sectionKey: String(row.section || 'All').toLowerCase(),
    className: row.class_name || null,
    examDate: row.exam_date,
    startTime: row.start_time ? pad2(row.start_time) : null,
    endTime: row.end_time ? pad2(row.end_time) : null,
    room: row.room || null,
    instructions: bi(row.instructions, row.instructions_ur),
    createdBy: row.created_by || null,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

/**
 * Validate and normalize exam payload from an admin/principal request.
 * Accepts camelCase from the UI and snake_case from CSV/API consumers and
 * returns a strict allow-list of database columns.
 */
export function normalizeExamPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const value = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);
  const pick = (camel, snake, fallback = '') => {
    if (has(camel)) return body[camel];
    if (has(snake)) return body[snake];
    return fallback;
  };
  const hasKey = (camel, snake) => has(camel) || has(snake);

  if (!partial || hasKey('examName', 'exam_name')) {
    const name = String(pick('examName', 'exam_name') ?? '').trim();
    if (!name) errors.push('exam_name_required');
    else if (name.length > 200) errors.push('exam_name_too_long');
    else value.exam_name = name;
    if (hasKey('examNameUr', 'exam_name_ur')) {
      value.exam_name_ur = String(pick('examNameUr', 'exam_name_ur') ?? '').trim() || null;
    }
  }

  if (!partial || hasKey('subject', 'subject')) {
    const subject = String(pick('subject', 'subject') ?? '').trim();
    if (!subject) errors.push('subject_required');
    else if (subject.length > 120) errors.push('subject_too_long');
    else value.subject = subject;
    if (hasKey('subjectUr', 'subject_ur')) {
      value.subject_ur = String(pick('subjectUr', 'subject_ur') ?? '').trim() || null;
    }
  }

  if (!partial || hasKey('examDate', 'exam_date')) {
    const date = String(pick('examDate', 'exam_date') ?? '').trim();
    if (!isValidDate(date)) errors.push('invalid_exam_date');
    else value.exam_date = date;
  }

  if (hasKey('section', 'section') || !partial) {
    const section = normalizeSection(pick('section', 'section', 'All'));
    if (!section) errors.push('invalid_section');
    else value.section = section;
  }

  if (hasKey('className', 'class_name')) {
    const className = String(pick('className', 'class_name') ?? '').trim();
    if (className.length > 80) errors.push('class_name_too_long');
    else value.class_name = className || null;
  } else if (!partial) {
    value.class_name = null;
  }

  const timeKeys = [
    ['startTime', 'start_time'],
    ['endTime', 'end_time'],
  ];
  for (const [camel, snake] of timeKeys) {
    if (hasKey(camel, snake)) {
      const raw = String(pick(camel, snake) ?? '').trim();
      if (!raw) {
        value[snake] = null;
      } else {
        const normalized = raw.slice(0, 5);
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(normalized)) errors.push(`invalid_${snake}`);
        else value[snake] = normalized;
      }
    } else if (!partial) {
      value[snake] = null;
    }
  }

  if (value.start_time && value.end_time && value.end_time <= value.start_time) {
    errors.push('end_before_start');
  }

  if (hasKey('room', 'room')) {
    const room = String(pick('room', 'room') ?? '').trim();
    if (room.length > 80) errors.push('room_too_long');
    else value.room = room || null;
  } else if (!partial) {
    value.room = null;
  }

  if (hasKey('instructions', 'instructions') || hasKey('instructionsUr', 'instructions_ur')) {
    value.instructions = String(pick('instructions', 'instructions') ?? '').trim().slice(0, 1000) || null;
    value.instructions_ur =
      String(pick('instructionsUr', 'instructions_ur') ?? '').trim().slice(0, 1000) || null;
  } else if (!partial) {
    value.instructions = null;
    value.instructions_ur = null;
  }

  return { value, errors };
}

function matchesAudience(row, sections, classes) {
  if (row.section === 'All') return true;
  if (!sections.has(row.section)) return false;
  if (!row.className) return true;
  return classes.size === 0 || classes.has(row.className);
}

/** Resolve which dated exam rows a user may see. */
export async function getExamSchedules({ profile = null, db = null } = {}) {
  const client = db || supabaseAdmin();
  const { data, error } = await client
    .from('exam_schedules')
    .select('*')
    .order('exam_date', { ascending: true })
    .order('start_time', { ascending: true });
  if (error) throw error;

  const rows = (data || []).map(shapeExam);
  if (!profile) return rows;

  if (profile.role === 'student') {
    const section = sectionLabel(profile.section);
    const classes = new Set(profile.class_name ? [profile.class_name] : []);
    return rows.filter((row) => matchesAudience(row, new Set([section]), classes));
  }

  if (profile.role === 'parent') {
    const { data: links, error: linkError } = await client
      .from('student_guardians')
      .select('student_id')
      .eq('parent_id', profile.id);
    if (linkError) throw linkError;
    const ids = (links || []).map((l) => l.student_id);
    if (!ids.length) return rows.filter((row) => row.section === 'All');
    const { data: children, error: childError } = await client
      .from('profiles')
      .select('id, section, class_name')
      .in('id', ids);
    if (childError) throw childError;
    const sections = new Set((children || []).map((c) => sectionLabel(c.section)));
    const classes = new Set((children || []).map((c) => c.class_name).filter(Boolean));
    return rows.filter((row) => matchesAudience(row, sections, classes));
  }

  if (profile.role === 'teacher') {
    const { data: classes, error: classError } = await client
      .from('classes')
      .select('name, section')
      .eq('teacher_id', profile.id);
    if (classError) throw classError;
    const sections = new Set((classes || []).map((c) => sectionLabel(c.section)));
    const classNames = new Set((classes || []).map((c) => c.name).filter(Boolean));
    return rows.filter(
      (row) =>
        row.section === 'All' ||
        (sections.has(row.section) && (!row.className || classNames.has(row.className)))
    );
  }

  return rows;
}

/**
 * Notify students (and linked parents) about a newly published exam paper.
 * Notification failures never block creation.
 */
export async function notifyExamSchedule(db, schedule) {
  try {
    const sectionKey = schedule.section === 'All' ? null : String(schedule.section).toLowerCase();
    let studentQuery = db.from('profiles').select('id, section, class_name').eq('role', 'student');
    if (sectionKey) studentQuery = studentQuery.eq('section', sectionKey);
    const { data: students, error: studentError } = await studentQuery;
    if (studentError || !students?.length) return;

    const eligible = students.filter((s) => {
      if (!sectionKey) return true;
      if (!schedule.class_name) return true;
      return !s.class_name || s.class_name === schedule.class_name;
    });
    const studentIds = eligible.map((s) => s.id);
    let parentIds = [];
    if (studentIds.length) {
      const { data: links } = await db
        .from('student_guardians')
        .select('parent_id')
        .in('student_id', studentIds);
      parentIds = [...new Set((links || []).map((l) => l.parent_id).filter(Boolean))];
    }

    const recipients = [...new Set([...studentIds, ...parentIds])];
    if (!recipients.length) return;

    const timeText = schedule.start_time ? ` at ${String(schedule.start_time).slice(0, 5)}` : '';
    const timeUr = schedule.start_time ? ` بوقت ${String(schedule.start_time).slice(0, 5)}` : '';
    const rows = recipients.map((userId) => ({
      user_id: userId,
      title: `Exam Schedule: ${schedule.exam_name}`,
      title_ur: `امتحانی شیڈول: ${schedule.exam_name_ur || schedule.exam_name}`,
      body: `${schedule.subject} — ${schedule.exam_date}${timeText}${schedule.room ? ` (${schedule.room})` : ''}`,
      body_ur: `${schedule.subject_ur || schedule.subject} — ${schedule.exam_date}${timeUr}${schedule.room ? ` (${schedule.room})` : ''}`,
      type: 'exam',
      related_id: String(schedule.id),
    }));
    await db.from('notifications').insert(rows);
  } catch (err) {
    console.warn('exam schedule notification warning:', err?.message || err);
  }
}
