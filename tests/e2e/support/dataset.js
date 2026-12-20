import { E2E_USERS, EXTRA_PROFILES } from './users.js';

const iso = (date) => date.toISOString().slice(0, 10);
const daysFromNow = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
};
const isoAt = (daysAgo, hour = 9) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};

function recentWeekdays(count) {
  const out = [];
  const d = new Date();
  while (out.length < count) {
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6) out.push(iso(d));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return out;
}

export function buildDataset() {
  const users = Object.values(E2E_USERS);
  const loginProfiles = users.map((u) => ({
    id: u.profileId,
    clerk_user_id: u.clerkId,
    role: u.role,
    full_name: u.fullName,
    email: u.email,
    phone: u.phone,
    section: u.section,
    class_name: u.className,
    avatar_url: null,
    created_at: isoAt(60),
  }));
  const profiles = [...loginProfiles, ...EXTRA_PROFILES.map((p) => ({ ...p, created_at: isoAt(55) }))];

  const classes = [
    { id: 'e2e-class-1', name: 'Class 4-A', section: 'primary', teacher_id: 'e2e-teacher-1' },
    { id: 'e2e-class-2', name: 'Class 7-A', section: 'middle', teacher_id: 'e2e-teacher-2' },
    { id: 'e2e-class-3', name: 'Class 10-A', section: 'secondary', teacher_id: 'e2e-teacher-3' },
  ];

  const student_guardians = [
    { id: 'e2e-sg-1', parent_id: 'e2e-parent-1', student_id: 'e2e-student-1', relation: 'Father' },
    { id: 'e2e-sg-2', parent_id: 'e2e-parent-1', student_id: 'e2e-student-3', relation: 'Father' },
    { id: 'e2e-sg-3', parent_id: 'e2e-parent-2', student_id: 'e2e-student-2', relation: 'Mother' },
  ];

  const results = [
    { id: 'e2e-res-1', student_id: 'e2e-student-1', subject: 'Mathematics', exam: 'Term 1', term: 'Term 1', marks: 94, total: 100, grade: 'A+' },
    { id: 'e2e-res-2', student_id: 'e2e-student-1', subject: 'English', exam: 'Term 1', term: 'Term 1', marks: 88, total: 100, grade: 'A' },
    { id: 'e2e-res-3', student_id: 'e2e-student-1', subject: 'Science', exam: 'Term 1', term: 'Term 1', marks: 91, total: 100, grade: 'A+' },
    { id: 'e2e-res-4', student_id: 'e2e-student-2', subject: 'Mathematics', exam: 'Term 1', term: 'Term 1', marks: 95, total: 100, grade: 'A+' },
    { id: 'e2e-res-5', student_id: 'e2e-student-2', subject: 'Science', exam: 'Term 1', term: 'Term 1', marks: 89, total: 100, grade: 'A' },
    { id: 'e2e-res-6', student_id: 'e2e-student-3', subject: 'Physics', exam: 'Mid-Term', term: 'Mid-Term', marks: 92, total: 100, grade: 'A+' },
    { id: 'e2e-res-7', student_id: 'e2e-student-3', subject: 'Chemistry', exam: 'Mid-Term', term: 'Mid-Term', marks: 86, total: 100, grade: 'A' },
    { id: 'e2e-res-8', student_id: 'e2e-student-3', subject: 'Mathematics', exam: 'Mid-Term', term: 'Mid-Term', marks: 90, total: 100, grade: 'A+' },
    { id: 'e2e-res-9', student_id: 'e2e-student-4', subject: 'English', exam: 'Term 1', term: 'Term 1', marks: 78, total: 100, grade: 'B' },
    { id: 'e2e-res-10', student_id: 'e2e-student-5', subject: 'Science', exam: 'Term 1', term: 'Term 1', marks: 72, total: 100, grade: 'B' },
    { id: 'e2e-res-11', student_id: 'e2e-student-6', subject: 'Physics', exam: 'Mid-Term', term: 'Mid-Term', marks: 84, total: 100, grade: 'A' },
  ];

  const weekdays = recentWeekdays(6);
  const attendance = [];
  const studentIds = ['e2e-student-1', 'e2e-student-2', 'e2e-student-3', 'e2e-student-4', 'e2e-student-5', 'e2e-student-6'];
  weekdays.forEach((date, dayIdx) => {
    studentIds.forEach((studentId, sIdx) => {
      const absent = (dayIdx === 2 && sIdx === 4) || (dayIdx === 4 && sIdx === 3);
      attendance.push({
        id: `e2e-att-${dayIdx}-${sIdx}`,
        student_id: studentId,
        date,
        status: absent ? 'Absent' : dayIdx === 1 && sIdx === 2 ? 'Late' : 'Present',
      });
    });
  });

  const fees = [
    {
      id: 'e2e-fee-paid-1',
      student_id: 'e2e-student-1',
      invoice_no: 'INV-2026-001',
      amount: 8500,
      due_date: daysFromNow(-5),
      status: 'Paid',
      paid_at: isoAt(4, 10),
    },
    {
      id: 'e2e-fee-pending-1',
      student_id: 'e2e-student-1',
      invoice_no: 'INV-2027-002',
      amount: 8500,
      due_date: daysFromNow(10),
      status: 'Pending',
      paid_at: null,
    },
    {
      id: 'e2e-fee-overdue-2',
      student_id: 'e2e-student-2',
      invoice_no: 'INV-2026-003',
      amount: 9500,
      due_date: daysFromNow(-20),
      status: 'Overdue',
      paid_at: null,
    },
    {
      id: 'e2e-fee-paid-3',
      student_id: 'e2e-student-3',
      invoice_no: 'INV-2026-004',
      amount: 11500,
      due_date: daysFromNow(-5),
      status: 'Paid',
      paid_at: isoAt(3, 11),
    },
    {
      id: 'e2e-fee-pending-4',
      student_id: 'e2e-student-4',
      invoice_no: 'INV-2026-005',
      amount: 8500,
      due_date: daysFromNow(5),
      status: 'Pending',
      paid_at: null,
    },
    {
      id: 'e2e-fee-overdue-5',
      student_id: 'e2e-student-5',
      invoice_no: 'INV-2026-006',
      amount: 9500,
      due_date: daysFromNow(-18),
      status: 'Overdue',
      paid_at: null,
    },
  ];

  const fee_transactions = [
    {
      id: 'e2e-tx-1',
      fee_id: 'e2e-fee-paid-1',
      student_id: 'e2e-student-1',
      amount: 8500,
      method: 'JazzCash',
      reference: 'JC-2026-0001',
      status: 'Completed',
      paid_at: isoAt(4, 10),
      created_at: isoAt(4, 10),
    },
    {
      id: 'e2e-tx-2',
      fee_id: 'e2e-fee-paid-3',
      student_id: 'e2e-student-3',
      amount: 11500,
      method: 'Bank Transfer',
      reference: 'HBL-2026-0002',
      status: 'Completed',
      paid_at: isoAt(3, 11),
      created_at: isoAt(3, 11),
    },
  ];

  const homework = [
    {
      id: 'e2e-hw-1',
      section: 'Primary',
      class_name: 'Class 4-A',
      subject: 'Mathematics',
      title: 'Multiplication Tables & Word Problems',
      title_ur: 'ضرب کے پہاڑے اور عبارتی سوالات',
      due_date: daysFromNow(4),
      created_by: 'e2e-teacher-1',
      teacher_id: 'e2e-teacher-1',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-hw-2',
      section: 'Primary',
      class_name: 'Class 4-A',
      subject: 'English',
      title: 'Read Story "The Kind Fox" & Write 5 Sentences',
      title_ur: 'کہانی پڑھیں اور 5 جملے لکھیں',
      due_date: daysFromNow(2),
      created_by: 'e2e-teacher-1',
      teacher_id: 'e2e-teacher-1',
      created_at: isoAt(4),
    },
    {
      id: 'e2e-hw-3',
      section: 'Middle',
      class_name: 'Class 7-A',
      subject: 'Science',
      title: 'Labelled Diagram of Plant Cell',
      title_ur: 'پودوں کے خلیے کی تصویر',
      due_date: daysFromNow(4),
      created_by: 'e2e-teacher-2',
      teacher_id: 'e2e-teacher-2',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-hw-4',
      section: 'Middle',
      class_name: 'Class 7-A',
      subject: 'Mathematics',
      title: 'Algebraic Expressions Worksheet',
      title_ur: 'الجبری جملے ورک شیٹ',
      due_date: daysFromNow(5),
      created_by: 'e2e-teacher-2',
      teacher_id: 'e2e-teacher-2',
      created_at: isoAt(3),
    },
    {
      id: 'e2e-hw-5',
      section: 'Secondary',
      class_name: 'Class 10-A',
      subject: 'Physics',
      title: 'Numerical Problems: Refraction & Lenses',
      title_ur: 'عددی سوالات: انعطاف نور اور عدسے',
      due_date: daysFromNow(4),
      created_by: 'e2e-teacher-3',
      teacher_id: 'e2e-teacher-3',
      created_at: isoAt(2),
    },
  ];

  const homework_submissions = [
    {
      id: 'e2e-hsub-1',
      homework_id: 'e2e-hw-2',
      student_id: 'e2e-student-1',
      status: 'Submitted',
      stars: 20,
      updated_at: isoAt(1),
    },
  ];

  const homework_attachments = [
    {
      id: 'e2e-hatt-1',
      homework_id: 'e2e-hw-2',
      uploaded_by: 'e2e-teacher-1',
      file_name: 'Reading Worksheet.pdf',
      file_path: 'homework-attachments/e2e-teacher-1/e2e-hw-2/seed.pdf',
      file_size: 2048,
      mime_type: 'application/pdf',
      created_at: isoAt(4),
    },
  ];

  const file_uploads = [
    {
      id: 'e2e-upload-1',
      student_id: 'e2e-student-1',
      homework_id: 'e2e-hw-2',
      file_name: 'reading-answers.pdf',
      file_path: 'homework-submissions/e2e-student-1/e2e-hw-2/seed.pdf',
      file_size: 1024,
      mime_type: 'application/pdf',
      created_at: isoAt(1),
    },
  ];

  const courses = [
    { id: 'e2e-course-1', title: 'Primary Mathematics', subject: 'Mathematics', section: 'Primary' },
    { id: 'e2e-course-2', title: 'Middle Science', subject: 'Science', section: 'Middle' },
    { id: 'e2e-course-3', title: 'Secondary Physics', subject: 'Physics', section: 'Secondary' },
  ];

  const lessons = [
    { id: 'e2e-lesson-1', course_id: 'e2e-course-1', title: 'Fractions & Pizza Slices', title_ur: 'کسور اور پیزا کے حصے', duration_min: 14, position: 1 },
    { id: 'e2e-lesson-2', course_id: 'e2e-course-2', title: 'Plant Cell Structure', title_ur: 'پودوں کے خلیے کی ساخت', duration_min: 22, position: 2 },
    { id: 'e2e-lesson-3', course_id: 'e2e-course-3', title: 'Wave Optics & Reflection', title_ur: 'لہری بصریات', duration_min: 28, position: 3 },
  ];

  const enrollments = [
    { id: 'e2e-enr-1', student_id: 'e2e-student-1', course_id: 'e2e-course-1', progress: 60 },
    { id: 'e2e-enr-2', student_id: 'e2e-student-2', course_id: 'e2e-course-2', progress: 45 },
    { id: 'e2e-enr-3', student_id: 'e2e-student-3', course_id: 'e2e-course-3', progress: 70 },
  ];

  const timetable_slots = [];
  const subjects = {
    'Class 4-A': { section: 'Primary', teacher: 'e2e-teacher-1', list: ['English', 'Mathematics', 'Science', 'Urdu', 'Art'] },
    'Class 7-A': { section: 'Middle', teacher: 'e2e-teacher-2', list: ['Mathematics', 'Science', 'English', 'Computer', 'Urdu'] },
    'Class 10-A': { section: 'Secondary', teacher: 'e2e-teacher-3', list: ['Physics', 'Chemistry', 'Mathematics', 'English', 'Urdu'] },
  };
  const slotTimes = [
    ['08:00', '08:45'],
    ['08:45', '09:30'],
    ['09:30', '10:15'],
    ['10:30', '11:15'],
    ['11:15', '12:00'],
  ];
  let slotSeq = 1;
  for (const [className, meta] of Object.entries(subjects)) {
    for (let day = 1; day <= 5; day += 1) {
      slotTimes.forEach(([start, end], idx) => {
        timetable_slots.push({
          id: `e2e-slot-${slotSeq++}`,
          class_name: className,
          section: meta.section,
          teacher_id: meta.teacher,
          day,
          start_time: start,
          end_time: end,
          subject: meta.list[(day + idx) % meta.list.length],
          room: day % 2 ? 'Room 101' : 'Room 102',
        });
      });
    }
  }

  const notices = [
    {
      id: 'e2e-notice-1',
      title: 'Annual Examination Date Sheet Released',
      title_ur: 'سالانہ امتحانات کی ڈیٹ شیٹ جاری',
      body: 'Final term exams begin next month. Check the datesheet in your portal.',
      body_ur: 'سالانہ امتحانات اگلے ماہ شروع ہوں گے۔ شیڈول پورٹل میں دیکھیں۔',
      category: 'exam',
      pinned: true,
      published_at: isoAt(3),
    },
    {
      id: 'e2e-notice-2',
      title: 'Parent–Teacher Meeting',
      title_ur: 'والدین اور اساتذہ کی ملاقات',
      body: 'Parents are invited to review term progress with class teachers.',
      body_ur: 'والدین کلاس ٹیچر سے تعلیمی پیش رفت کا جائزہ لیں۔',
      category: 'events',
      pinned: false,
      published_at: isoAt(6),
    },
  ];

  const exam_schedules = [
    {
      id: 'e2e-exam-1',
      exam_name: 'First Term Examination',
      exam_name_ur: 'پہلا سہ ماہی امتحان',
      subject: 'Mathematics',
      subject_ur: 'ریاضی',
      section: 'Primary',
      class_name: 'Class 4-A',
      exam_date: daysFromNow(12),
      start_time: '09:00',
      end_time: '11:00',
      room: 'Hall A',
      instructions: 'Bring your own stationery.',
      instructions_ur: 'اپنا سامان ساتھ لائیں۔',
      created_by: 'e2e-admin-1',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-exam-2',
      exam_name: 'Mid-Term Examination',
      exam_name_ur: 'وسطی امتحان',
      subject: 'Physics',
      subject_ur: 'طبیعیات',
      section: 'Secondary',
      class_name: 'Class 10-A',
      exam_date: daysFromNow(14),
      start_time: '09:00',
      end_time: '12:00',
      room: 'Hall B',
      instructions: null,
      instructions_ur: null,
      created_by: 'e2e-admin-1',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-exam-3',
      exam_name: 'Science Quiz',
      exam_name_ur: 'سائنس کوئز',
      subject: 'Science',
      subject_ur: 'سائنس',
      section: 'Middle',
      class_name: 'Class 7-A',
      exam_date: daysFromNow(10),
      start_time: '10:00',
      end_time: '11:30',
      room: 'Lab 1',
      instructions: 'Written quiz covering chapters 1–4.',
      instructions_ur: 'ابواب 1 تا 4 تحریری کوئز۔',
      created_by: 'e2e-admin-1',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-exam-4',
      exam_name: 'Annual Sports Day',
      exam_name_ur: 'سالانہ کھیلوں کا دن',
      subject: 'Physical Education',
      subject_ur: 'جسمانی تعلیم',
      section: 'All',
      class_name: null,
      exam_date: daysFromNow(20),
      start_time: '08:30',
      end_time: '13:00',
      room: 'Ground',
      instructions: null,
      instructions_ur: null,
      created_by: 'e2e-admin-1',
      created_at: isoAt(1),
    },
  ];

  const messages = [
    {
      id: 'e2e-msg-1',
      sender_id: 'e2e-teacher-1',
      recipient_id: 'e2e-parent-1',
      student_id: 'e2e-student-1',
      subject: "Ali's progress update",
      body: 'Ali has been doing well in mathematics this term. Please review the attached note.',
      read_at: null,
      attachment_path: 'message-attachments/e2e-teacher-1/seed-note.pdf',
      attachment_name: 'progress-note.pdf',
      attachment_mime: 'application/pdf',
      attachment_size: 2048,
      created_at: isoAt(1, 10),
    },
    {
      id: 'e2e-msg-2',
      sender_id: 'e2e-parent-1',
      recipient_id: 'e2e-teacher-1',
      student_id: 'e2e-student-1',
      subject: "Ali's progress update",
      body: 'Thank you for the update. We will review it at home.',
      read_at: isoAt(0, 8),
      attachment_path: null,
      attachment_name: null,
      attachment_mime: null,
      attachment_size: null,
      created_at: isoAt(0, 7),
    },
  ];

  const notifications = [
    {
      id: 'e2e-notif-1',
      user_id: 'e2e-parent-1',
      title: 'Fee Payment Received',
      title_ur: 'فیس ادائیگی موصول ہوئی',
      body: 'Invoice INV-2026-001 has been marked as paid.',
      body_ur: 'انوائس INV-2026-001 ادا شدہ نشان زد کر دی گئی ہے۔',
      type: 'fee',
      related_id: 'e2e-fee-paid-1',
      read: false,
      created_at: isoAt(1, 9),
    },
    {
      id: 'e2e-notif-2',
      user_id: 'e2e-parent-1',
      title: 'New message from teacher',
      title_ur: 'استاد کا نیا پیغام',
      body: 'Hina Tariq: Ali has been doing well in mathematics this term.',
      body_ur: 'حنا طارق: علی ریاضی میں اچھی کارکردگی دکھا رہا ہے۔',
      type: 'message',
      related_id: 'e2e-msg-1',
      read: false,
      created_at: isoAt(1, 10),
    },
    {
      id: 'e2e-notif-3',
      user_id: 'e2e-student-1',
      title: 'Homework Submitted',
      title_ur: 'ہوم ورک جمع کرا دیا گیا',
      body: 'Your homework submission has been recorded.',
      body_ur: 'آپ کا ہوم ورک جمع کرا دیا گیا ہے۔',
      type: 'success',
      related_id: 'e2e-hw-2',
      read: false,
      created_at: isoAt(1, 12),
    },
    {
      id: 'e2e-notif-4',
      user_id: 'e2e-teacher-1',
      title: 'New message from parent',
      title_ur: 'والدین کا نیا پیغام',
      body: 'Rashid Raza: Thank you for the update.',
      body_ur: 'راشد رضا: اپ ڈیٹ کا شکریہ۔',
      type: 'message',
      related_id: 'e2e-msg-2',
      read: true,
      created_at: isoAt(0, 7),
    },
  ];

  const notification_deliveries = [
    {
      id: 'e2e-del-1',
      notification_id: 'e2e-notif-1',
      user_id: 'e2e-parent-1',
      channel: 'email',
      destination: 'rashid.raza@brightpath.test',
      status: 'skipped',
      provider: 'resend',
      provider_message_id: null,
      error: 'provider_not_configured',
      created_at: isoAt(1, 9),
    },
    {
      id: 'e2e-del-2',
      notification_id: 'e2e-notif-3',
      user_id: 'e2e-student-1',
      channel: 'push',
      destination: 'user:e2e-student-1',
      status: 'failed',
      provider: 'webhook',
      provider_message_id: null,
      error: 'timeout',
      created_at: isoAt(1, 12),
    },
    {
      id: 'e2e-del-3',
      notification_id: 'e2e-notif-4',
      user_id: 'e2e-teacher-1',
      channel: 'whatsapp',
      destination: '+923000000004',
      status: 'sent',
      provider: 'meta_whatsapp',
      provider_message_id: 'wamid.test-3',
      error: null,
      created_at: isoAt(0, 7),
    },
  ];

  const audit_logs = [
    {
      id: 'e2e-audit-1',
      actor_id: 'e2e-admin-1',
      actor_role: 'admin',
      action: 'exam.created',
      entity_type: 'exam_schedule',
      entity_id: 'e2e-exam-1',
      summary: 'Created exam paper First Term Examination (Mathematics)',
      metadata: { section: 'Primary', className: 'Class 4-A' },
      ip: '127.0.0.1',
      user_agent: 'Playwright',
      created_at: isoAt(2, 8),
    },
    {
      id: 'e2e-audit-2',
      actor_id: 'e2e-accountant-1',
      actor_role: 'accountant',
      action: 'fee.desk_payment',
      entity_type: 'fee',
      entity_id: 'e2e-fee-paid-1',
      summary: 'Settled invoice INV-2026-001 via JazzCash',
      metadata: { amount: 8500, method: 'JazzCash' },
      ip: '127.0.0.1',
      user_agent: 'Playwright',
      created_at: isoAt(4, 10),
    },
    {
      id: 'e2e-audit-3',
      actor_id: 'e2e-teacher-1',
      actor_role: 'teacher',
      action: 'homework.assigned',
      entity_type: 'homework',
      entity_id: 'e2e-hw-1',
      summary: 'Assigned Mathematics homework to Class 4-A',
      metadata: { className: 'Class 4-A' },
      ip: '127.0.0.1',
      user_agent: 'Playwright',
      created_at: isoAt(2, 9),
    },
  ];

  const admissions = [
    {
      id: 'e2e-adm-1',
      applicant_name: 'Zoya Ahmed',
      guardian_name: 'Waseem Ahmed',
      email: 'waseem.ahmed@example.test',
      phone: '+92 321 0000001',
      section: 'Primary',
      message: 'Seeking admission in Class 1.',
      status: 'New',
      remarks: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: isoAt(2, 13),
    },
    {
      id: 'e2e-adm-2',
      applicant_name: 'Daniyal Khan',
      guardian_name: 'Salman Khan',
      email: 'salman.khan@example.test',
      phone: '+92 321 0000002',
      section: 'Middle',
      message: 'Transfer from another school.',
      status: 'Contacted',
      remarks: 'Called guardian; documents pending.',
      reviewed_by: 'e2e-admin-1',
      reviewed_at: isoAt(1, 14),
      created_at: isoAt(5, 11),
    },
  ];

  const academic_events = [
    {
      id: 'e2e-cal-1',
      title: 'Parent Teacher Meeting',
      title_ur: 'والدین اساتذہ ملاقات',
      description: 'Term progress meeting for all sections.',
      description_ur: 'تمام سیکشنز کے لیے تعلیمی ملاقات۔',
      event_date: daysFromNow(3),
      start_time: '09:00',
      end_time: '12:00',
      location: 'School Hall',
      created_by: 'e2e-admin-1',
      created_at: isoAt(2),
    },
    {
      id: 'e2e-cal-2',
      title: 'Science Exhibition',
      title_ur: 'سائنس نمائش',
      description: 'Student projects from Middle and Secondary.',
      description_ur: 'مڈل اور سیکنڈری کے منصوبے۔',
      event_date: daysFromNow(9),
      start_time: '10:00',
      end_time: '14:00',
      location: 'Main Campus',
      created_by: 'e2e-admin-1',
      created_at: isoAt(1),
    },
  ];

  const quiz_attempts = [
    {
      id: 'e2e-quiz-1',
      student_id: 'e2e-student-1',
      section: 'Primary',
      score: 80,
      total_questions: 5,
      correct: 4,
      time_taken: 120,
      answers: [2, 2, 2, 1, 0],
      created_at: isoAt(3, 15),
    },
  ];

  const fee_payments = [];

  return {
    profiles,
    classes,
    student_guardians,
    results,
    attendance,
    fees,
    fee_transactions,
    homework,
    homework_submissions,
    homework_attachments,
    file_uploads,
    courses,
    lessons,
    enrollments,
    timetable_slots,
    notices,
    exam_schedules,
    messages,
    notifications,
    notification_deliveries,
    audit_logs,
    admissions,
    academic_events,
    quiz_attempts,
    fee_payments,
  };
}
