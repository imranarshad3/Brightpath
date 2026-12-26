import 'server-only';
import { matchesHomeworkAudience } from '@/lib/homework-audience';
import { sectionLabel } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getExamSchedules } from '@/lib/exams';

const bi = (en, ur) => ({ en: en || '', ur: ur || en || '' });
const SECTION_LABEL = { primary: 'Primary', middle: 'Middle', secondary: 'Secondary' };

function dateLabel(value) {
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
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Everything a signed-in student's portal shows, resolved in one pass.
 */
export async function getStudentPortal(profile) {
  const db = supabaseAdmin();
  const section = sectionLabel(profile.section);

  const [resultsRes, attendanceRes, feesRes, homeworkRes, subsRes, enrollRes, noticesRes, uploadsRes, exams] =
    await Promise.all([
      db.from('results').select('*').eq('student_id', profile.id).order('subject'),
      db.from('attendance').select('status, date').eq('student_id', profile.id).order('date', { ascending: false }),
      db.from('fees').select('*').eq('student_id', profile.id).order('due_date', { ascending: false }),
      db.from('homework').select('*').eq('section', section).order('due_date', { ascending: true }),
      db.from('homework_submissions').select('homework_id, status, stars').eq('student_id', profile.id),
      db.from('enrollments').select('course_id, progress').eq('student_id', profile.id),
      db.from('notices').select('*').order('published_at', { ascending: false }).limit(6),
      db.from('file_uploads').select('homework_id, file_name, file_path, created_at').eq('student_id', profile.id).order('created_at', { ascending: false }),
      getExamSchedules({ profile, db }),
    ]);

  const firstError = [
    resultsRes.error, attendanceRes.error, feesRes.error,
    homeworkRes.error, subsRes.error, enrollRes.error, noticesRes.error,
  ].find(Boolean);
  if (firstError) throw firstError;

  const visibleHomework = (homeworkRes.data || []).filter((task) => matchesHomeworkAudience(task, profile));
  const homeworkIds = visibleHomework.map((h) => h.id);
  let attachmentRows = [];
  if (homeworkIds.length) {
    const { data, error: attachmentError } = await db
      .from('homework_attachments')
      .select('*')
      .in('homework_id', homeworkIds)
      .order('created_at', { ascending: true });
    if (!attachmentError) attachmentRows = data || [];
  }

  const submissionByHomework = new Map((subsRes.data || []).map((s) => [s.homework_id, s]));
  const uploadByHomework = new Map();
  for (const upload of uploadsRes.data || []) {
    if (upload.homework_id && !uploadByHomework.has(upload.homework_id)) {
      uploadByHomework.set(upload.homework_id, upload);
    }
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

  const homework = visibleHomework.map((h) => {
    const sub = submissionByHomework.get(h.id);
    const upload = uploadByHomework.get(h.id);
    return {
      id: h.id,
      section: h.section,
      className: h.class_name,
      subject: h.subject,
      title: bi(h.title, h.title_ur),
      due: dateLabel(h.due_date),
      dueDate: h.due_date,
      status: sub?.status === 'Submitted' ? 'Submitted' : 'Pending',
      stars: sub?.stars || 0,
      submissionFile: upload
        ? {
            fileName: upload.file_name,
            filePath: upload.file_path,
            downloadUrl: `/api/files/download?path=${encodeURIComponent(upload.file_path)}`,
          }
        : null,
      attachments: attachmentsByHomework.get(h.id) || [],
    };
  });

  const courseIds = (enrollRes.data || []).map((e) => e.course_id);
  let lessons = [];
  if (courseIds.length) {
    const { data: courseLessons } = await db
      .from('lessons')
      .select('id, title, title_ur, duration_min, course_id')
      .in('course_id', courseIds)
      .order('position', { ascending: true });
    const { data: courses } = await db.from('courses').select('id, title, section').in('id', courseIds);
    const courseById = new Map((courses || []).map((c) => [c.id, c]));
    lessons = (courseLessons || []).map((l) => {
      const course = courseById.get(l.course_id);
      return {
        id: l.id,
        level: SECTION_LABEL[String(course?.section || '').toLowerCase()] || section,
        subject: course?.title || 'Lesson',
        title: bi(l.title, l.title_ur),
        duration: l.duration_min ? `${l.duration_min} min` : '—',
        teacher: 'Faculty',
      };
    });
  }

  const attendance = attendanceRes.data || [];
  const present = attendance.filter((a) => a.status === 'Present').length;

  return {
    results: (resultsRes.data || []).map((r) => ({
      id: r.id,
      studentName: profile.full_name,
      className: profile.class_name,
      section,
      term: r.term || r.exam || 'Term 1',
      subject: r.subject,
      marks: r.marks,
      total: r.total || 100,
      grade: r.grade || '—',
    })),
    attendance: {
      total: attendance.length,
      present,
      percentage: attendance.length ? Math.round((present / attendance.length) * 100) : null,
      recent: attendance.slice(0, 10).map((a) => ({ status: a.status, date: dateLabel(a.date), dateIso: a.date })),
    },
    fees: (feesRes.data || []).map((f) => ({
      id: f.id,
      invoiceNo: f.invoice_no,
      month: monthLabel(f.due_date),
      amount: f.amount,
      status: f.status,
      paidAt: f.paid_at ? dateLabel(f.paid_at) : null,
      paidAtIso: f.paid_at,
      dueDate: f.due_date,
    })),
    homework,
    lectures: lessons,
    stars: homework.reduce((sum, h) => sum + (h.status === 'Submitted' ? h.stars || 0 : 0), 0),
    enrollments: enrollRes.data || [],
    notices: (noticesRes.data || []).map((n) => ({
      id: n.id,
      title: bi(n.title, n.title_ur),
      body: bi(n.body, n.body_ur),
      categoryLabel: bi(n.category || 'General', n.category === 'exam' ? 'امتحان' : 'اعلان'),
      date: dateLabel(n.published_at),
      publishedAt: n.published_at,
      pinned: n.pinned,
    })),
    exams,
  };
}
