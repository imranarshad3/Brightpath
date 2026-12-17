import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';

// ---------------------------------------------------------------------------
// Shared shaping helpers
// ---------------------------------------------------------------------------

export const bien = (en, ur) => ({ en: en || '', ur: ur || en || '' });

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function dateLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function monthLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const SECTION_LABEL = {
  primary: 'Primary (PG – Class 4)',
  middle: 'Middle (Class 5 – 8)',
  secondary: 'Secondary (Class 9 – 10)',
};

const pct = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

function attendancePct(rows) {
  if (!rows.length) return null;
  return pct(rows.filter((r) => r.status === 'Present').length, rows.length);
}

function averageScore(results) {
  if (!results.length) return 0;
  const sum = results.reduce((acc, r) => acc + (Number(r.marks) / Number(r.total || 100)) * 100, 0);
  return Math.round(sum / results.length);
}

async function noticesFor(limit = 6) {
  const { data, error } = await supabaseAdmin()
    .from('notices')
    .select('*')
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []).map((n) => ({
    id: n.id,
    title: bien(n.title, n.title_ur),
    body: bien(n.body, n.body_ur),
    categoryLabel: bien(n.category || 'General', n.category === 'exam' ? 'امتحان' : 'اعلان'),
    date: dateLabel(n.published_at),
    publishedAt: n.published_at,
    pinned: n.pinned,
  }));
}

// ---------------------------------------------------------------------------
// Parent portal
// ---------------------------------------------------------------------------

export async function getParentPortal(profile) {
  const db = supabaseAdmin();

  const { data: links, error: linkError } = await db
    .from('student_guardians')
    .select('student_id, relation')
    .eq('parent_id', profile.id);
  if (linkError) throw linkError;

  const childIds = (links || []).map((l) => l.student_id);
  if (!childIds.length) {
    return { children: [], childrenCount: 0, notices: await noticesFor(4), messages: [] };
  }

  const [studentsRes, resultsRes, feesRes, attendanceRes, classesRes] = await Promise.all([
    db.from('profiles').select('id, full_name, class_name, section, email').in('id', childIds),
    db.from('results').select('*').in('student_id', childIds).order('subject'),
    db.from('fees').select('*').in('student_id', childIds).order('due_date', { ascending: false }),
    db.from('attendance').select('student_id, status').in('student_id', childIds),
    db.from('classes').select('name, teacher_id'),
  ]);

  const students = studentsRes.data || [];
  const classTeacher = new Map((classesRes.data || []).map((c) => [c.name, c.teacher_id]));
  const teacherIds = [...new Set([...classTeacher.values()].filter(Boolean))];

  const { data: teachers } = teacherIds.length
    ? await db.from('profiles').select('id, full_name').in('id', teacherIds)
    : { data: [] };
  const teacherName = new Map((teachers || []).map((t) => [t.id, t.full_name]));

  const classNames = [...new Set(students.map((s) => s.class_name).filter(Boolean))];
  const { data: homeworkRows } = classNames.length
    ? await db.from('homework').select('*').in('class_name', classNames).order('due_date', { ascending: true })
    : { data: [] };

  const { data: submissions } = await db
    .from('homework_submissions')
    .select('homework_id, student_id, status, stars')
    .in('student_id', childIds);

  const subKey = new Map((submissions || []).map((s) => [`${s.student_id}:${s.homework_id}`, s]));

  const children = students.map((student) => {
    const childResults = (resultsRes.data || [])
      .filter((r) => r.student_id === student.id)
      .map((r) => ({
        id: r.id,
        subject: r.subject,
        term: r.term || r.exam || 'Term 1',
        marks: r.marks,
        total: r.total || 100,
        grade: r.grade || '—',
      }))
      .sort((a, b) => b.marks - a.marks);

    const childFees = (feesRes.data || [])
      .filter((f) => f.student_id === student.id)
      .map((f) => ({
        id: f.id,
        invoice: f.invoice_no,
        invoiceId: f.invoice_no,
        month: monthLabel(f.due_date),
        dueDate: f.due_date,
        amount: f.amount,
        status: f.status,
        paidAt: f.paid_at ? dateLabel(f.paid_at) : null,
        paidAtIso: f.paid_at,
        studentName: student.full_name,
      }));

    const sectionKey = (student.section || 'primary').toLowerCase();
    const childHomework = (homeworkRows || [])
      .filter((h) => h.class_name === student.class_name)
      .map((h) => {
        const sub = subKey.get(`${student.id}:${h.id}`);
        return {
          id: h.id,
          subject: h.subject,
          title: bien(h.title, h.title_ur),
          due: dateLabel(h.due_date),
          dueDate: h.due_date,
          status: sub?.status === 'Submitted' ? 'Submitted' : 'Pending',
          stars: sub?.stars || 0,
          section: h.section,
        };
      });

    const rows = (attendanceRes.data || []).filter((a) => a.student_id === student.id);

    return {
      id: student.id,
      name: student.full_name,
      className: student.class_name,
      section: sectionKey,
      sectionKey,
      sectionLabel: SECTION_LABEL[sectionKey] || 'Primary',
      teacherId: classTeacher.get(student.class_name) || null,
      teacher: teacherName.get(classTeacher.get(student.class_name)) || null,
      attendancePct: attendancePct(rows),
      avgMarks: averageScore(childResults),
      results: childResults,
      fees: childFees,
      homework: childHomework,
      pendingHomework: childHomework.filter((h) => h.status !== 'Submitted').length,
      stars: childHomework.reduce((sum, h) => sum + h.stars, 0),
    };
  });

  const { data: messageRows, error: messagesError } = await db
    .from('messages')
    .select('id, sender_id, recipient_id, body, read_at, created_at')
    .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
    .order('created_at', { ascending: false })
    .limit(50);
  if (messagesError) throw messagesError;

  const otherIds = [...new Set((messageRows || []).map((m) =>
    m.sender_id === profile.id ? m.recipient_id : m.sender_id
  ).filter(Boolean))];
  const { data: otherProfiles } = otherIds.length
    ? await db.from('profiles').select('id, full_name').in('id', otherIds)
    : { data: [] };
  const otherName = new Map((otherProfiles || []).map((p) => [p.id, p.full_name]));

  const messages = (messageRows || []).map((m) => {
    const otherId = m.sender_id === profile.id ? m.recipient_id : m.sender_id;
    return {
      id: m.id,
      direction: m.sender_id === profile.id ? 'sent' : 'received',
      body: m.body,
      otherName: otherName.get(otherId) || null,
      readAt: m.read_at,
      createdAt: m.created_at,
    };
  });

  return {
    children,
    childrenCount: children.length,
    notices: await noticesFor(4),
    messages,
  };
}
