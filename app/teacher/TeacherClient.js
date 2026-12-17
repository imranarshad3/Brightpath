'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import {
  Panel,
  PortalHero,
  PortalNote,
  PortalRow,
  QuickAction,
  StatTile,
} from '../../components/Portal';
import {
  Badge,
  Button,
  FilterChips,
  FormField,
  Input,
  Modal,
  ProgressRing,
  Select,
  Table,
} from '../../components/ui';
import { useProfile } from '../../lib/useProfile';
import { formatDate, statusLabel, sectionLabel, sectionShortLabel } from '@/lib/format';

const EMPTY = [];

const isoInDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function TeacherClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const students = data?.students || EMPTY;
  const homework = data?.homework || EMPTY;
  const lectures = data?.lectures || EMPTY;
  const results = data?.results || EMPTY;
  const classes = data?.classes || EMPTY;

  const [tab, setTab] = useState('overview');
  const [messages, setMessages] = useState(data?.messages || EMPTY);
  const [markingId, setMarkingId] = useState(null);
  const [sectionFilter, setSectionFilter] = useState('All');
  const [hwOpen, setHwOpen] = useState(false);
  const [hwForm, setHwForm] = useState({ section: 'Middle', className: 'Class 7-A', subject: 'Mathematics', title: '', due: isoInDays(5) });
  const [lecOpen, setLecOpen] = useState(false);
  const [lecForm, setLecForm] = useState({ level: 'Middle', subject: 'Mathematics', title: '', duration: '22:00' });
  const [editResult, setEditResult] = useState(null);
  const [markVal, setMarkVal] = useState(90);
  const { profile } = useProfile(initialProfile);

  async function addHomework(form) {
    const res = await fetch('/api/homework', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: form.section,
        className: form.className,
        subject: form.subject,
        title: form.title,
        dueDate: form.due,
      }),
    });
    if (!res.ok) throw new Error('assign failed');
    router.refresh();
  }

  async function addLecture(form) {
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: form.level,
        subject: form.subject,
        title: form.title,
        duration: form.duration,
      }),
    });
    if (!res.ok) throw new Error('publish failed');
    router.refresh();
  }

  async function updateResultMarks(id, marks) {
    const res = await fetch(`/api/results/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marks: Number(marks) }),
    });
    if (!res.ok) throw new Error('marks failed');
    router.refresh();
  }

  async function markMessageRead(id) {
    setMarkingId(id);
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('mark failed');
      const payload = await res.json().catch(() => ({}));
      const readAt = payload.updated?.[0]?.read_at || new Date().toISOString();
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, readAt } : m)));
      showToast(lang === 'ur' ? 'پیغام پڑھا ہوا نشان زد ہو گیا' : 'Message marked as read');
      router.refresh();
    } catch {
      showToast(lang === 'ur' ? 'پیغام اپ ڈیٹ نہیں ہو سکا' : 'Message could not be updated');
    } finally {
      setMarkingId(null);
    }
  }

  const attendanceStudents = students.filter((s) => s.attendancePct != null);
  const avgAttendance = attendanceStudents.length
    ? Math.round(attendanceStudents.reduce((sum, s) => sum + s.attendancePct, 0) / attendanceStudents.length)
    : null;

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'استاد ڈیش بورڈ' : 'Teacher Home' },
    { key: 'classes', icon: 'users', label: lang === 'ur' ? 'میری کلاسز' : 'My Classes' },
    { key: 'homework', icon: 'clipboard', label: lang === 'ur' ? 'ہوم ورک تفویض' : 'Homework' },
    { key: 'marks', icon: 'chart', label: lang === 'ur' ? 'نمبروں کا اندراج' : 'Enter Marks' },
    { key: 'lectures', icon: 'video', label: lang === 'ur' ? 'لیکچرز و مواد' : 'Lectures & Notes' },
    { key: 'messages', icon: 'mail', label: lang === 'ur' ? 'والدین کے پیغامات' : 'Parent Messages' },
    { key: 'attendance', icon: 'checkCircle', externalHref: '/teacher/attendance', label: lang === 'ur' ? 'روزانہ حاضری' : 'Mark Attendance' },
    { key: 'timetable', icon: 'clock', externalHref: '/timetable', label: lang === 'ur' ? 'ٹائم ٹیبل' : 'Timetable' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const classStudents = useMemo(() => {
    if (sectionFilter === 'All') return students;
    return students.filter((s) => s.section === sectionFilter);
  }, [students, sectionFilter]);

  const submitHw = async (e) => {
    e.preventDefault();
    if (!hwForm.title.trim()) {
      showToast(lang === 'ur' ? 'ہوم ورک کا عنوان درج کریں' : 'Enter homework title');
      return;
    }
    try {
      await addHomework(hwForm);
      setHwOpen(false);
      setHwForm({ section: 'Middle', className: 'Class 7-A', subject: 'Mathematics', title: '', due: isoInDays(5) });
      showToast(lang === 'ur' ? 'نیا ہوم ورک تفویض کر دیا گیا!' : 'Homework assigned and synced to student portals!');
    } catch {
      showToast(lang === 'ur' ? 'ہوم ورک محفوظ نہیں ہو سکا' : 'Homework could not be saved');
    }
  };

  const submitLec = async (e) => {
    e.preventDefault();
    if (!lecForm.title.trim()) {
      showToast(lang === 'ur' ? 'لیکچر کا عنوان درج کریں' : 'Enter lecture title');
      return;
    }
    try {
      await addLecture(lecForm);
      setLecOpen(false);
      setLecForm({ level: 'Middle', subject: 'Mathematics', title: '', duration: '22:00' });
      showToast(lang === 'ur' ? 'ریکارڈڈ لیکچر شائع ہو گیا!' : 'Lecture published to student LMS!');
    } catch {
      showToast(lang === 'ur' ? 'لیکچر شائع نہیں ہو سکا' : 'Lecture could not be published');
    }
  };

  const submitMarks = async (e) => {
    e.preventDefault();
    if (!editResult) return;
    try {
      await updateResultMarks(editResult.id, markVal);
      showToast(
        lang === 'ur'
          ? `${editResult.studentName} کے نمبر اپ ڈیٹ ہو گئے`
          : `Saved marks for ${editResult.studentName} (${markVal}/100)`
      );
      setEditResult(null);
    } catch {
      showToast(lang === 'ur' ? 'نمبر محفوظ نہیں ہو سکے' : 'Marks could not be saved');
    }
  };

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who={profile?.full_name || 'Faculty'}
      roleLabel={lang === 'ur' ? 'فیکلٹی' : 'Faculty'}
      avatarTone="purple"
    >
      <PortalHero
        eyebrow={lang === 'ur' ? 'اساتذہ پورٹل' : 'Faculty portal'}
        title={lang === 'ur' ? 'ٹیچر ورک اسپیس' : 'Teacher Workspace'}
        subtitle={
          lang === 'ur'
            ? 'روزانہ حاضری، ہوم ورک، لیکچرز اور امتحانی نمبرز کا اندراج'
            : 'Daily attendance, assignments, recorded lessons and the gradebook — one calm desk.'
        }
        chips={[
          { icon: 'users', label: `${students.length} ${lang === 'ur' ? 'طلبہ' : 'students'}` },
          { icon: 'clipboard', label: `${homework.filter((h) => h.status === 'Pending').length} ${lang === 'ur' ? 'زیرِ جائزہ' : 'awaiting review'}`, gold: true },
          {
            icon: 'clock',
            label: (data?.todaySchedule || [])[0]
              ? `${lang === 'ur' ? 'پہلی کلاس' : 'First period'} ${(data.todaySchedule[0].time)}`
              : lang === 'ur' ? 'آج کوئی کلاس نہیں' : 'No classes today',
          },
        ]}
        actions={
          <>
            <Link href="/teacher/attendance" className="btn">
              <Icon name="checkCircle" size={16} />
              {lang === 'ur' ? 'حاضری لگائیں' : 'Mark Attendance'}
            </Link>
            <Button variant="ghost" onClick={() => setHwOpen(true)}>
              <Icon name="plus" size={16} />
              {lang === 'ur' ? 'ہوم ورک دیں' : 'Assign Homework'}
            </Button>
          </>
        }
        monogram="T"
      />

      <div className="portal-stats">
        <StatTile
          icon="users"
          label={lang === 'ur' ? 'کلاس روسٹر' : 'Class roster'}
          value={students.length}
          note={lang === 'ur' ? 'پی جی تا کلاس 10' : 'PG – Class 10 batches'}
        />
        <StatTile
          tone="gold"
          icon="clipboard"
          label={lang === 'ur' ? 'فعال اسائنمنٹس' : 'Active assignments'}
          value={homework.length}
          note={`${homework.filter((h) => h.status === 'Pending').length} ${lang === 'ur' ? 'زیرِ جائزہ' : 'pending review'}`}
        />
        <StatTile
          tone="blue"
          icon="video"
          label={lang === 'ur' ? 'شائع شدہ لیکچرز' : 'Published lectures'}
          value={lectures.length}
          note={lang === 'ur' ? 'ایل ایم ایس کتب خانہ' : 'LMS library synced'}
        />
        <StatTile
          tone="green"
          icon="chart"
          label={lang === 'ur' ? 'ریکارڈ شدہ نمبر' : 'Graded entries'}
          value={results.length}
          note={lang === 'ur' ? 'لائیو گریڈ بک' : 'Live gradebook'}
        />
      </div>

      {tab === 'overview' && (
        <div className="portal-split wide-left">
          <div>
          <Panel
            eyebrow={lang === 'ur' ? 'آج' : 'Today'}
            title={lang === 'ur' ? 'تدریسی شیڈول' : "Today's schedule"}
            action={
              <Link href="/teacher/attendance" className="text-link">
                {lang === 'ur' ? 'حاضری رجسٹر' : 'Open register'} →
              </Link>
            }
          >
            <div className="portal-list">
              {!(data?.todaySchedule || []).length && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur'
                    ? 'آج کے لیے کوئی تدریسی دورانیہ شیڈول نہیں ہے۔'
                    : 'No teaching periods are scheduled for today.'}
                </p>
              )}
              {(data?.todaySchedule || []).map((slot) => (
                <PortalRow
                  key={`${slot.time}-${slot.className}`}
                  time={slot.time}
                  timeLabel={slot.timeLabel}
                  title={slot.title}
                  meta={
                    <>
                      <span>{slot.room}</span>
                      <span>{slot.subject}</span>
                      <Badge
                        tone={
                          slot.section === 'Primary'
                            ? 'purple'
                            : slot.section === 'Middle'
                              ? 'blue'
                              : 'green'
                        }
                      >
                        {sectionShortLabel(slot.section, lang)}
                      </Badge>
                    </>
                  }
                  action={<Badge tone="green">{lang === 'ur' ? 'تیار' : 'Ready'}</Badge>}
                />
              ))}
            </div>
            {homework.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <PortalNote icon="clipboard" title={lang === 'ur' ? 'جائزے کا قطار' : 'Review queue'}>
                  {lang === 'ur'
                    ? `${homework.filter((h) => h.status !== 'Submitted').length} اسائنمنٹس میں ابھی جمع کرائی کا انتظار ہے۔`
                    : `${homework.filter((h) => h.status !== 'Submitted').length} of ${homework.length} assignments are still awaiting a submission.`}
                </PortalNote>
              </div>
            )}
          </Panel>

          <Panel
            eyebrow={lang === 'ur' ? 'جائزہ' : 'Review'}
            title={lang === 'ur' ? 'جانچ کے منتظر ہوم ورک' : 'Homework to review'}
            action={
              <button type="button" className="text-link" onClick={() => setTab('homework')}>
                {lang === 'ur' ? 'سب دیکھیں' : 'See all'} →
              </button>
            }
          >
            <div className="portal-list">
              {!homework.length && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur' ? 'ابھی کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned yet.'}
                </p>
              )}
              {homework.slice(0, 4).map((hw) => (
                <PortalRow
                  key={hw.id}
                  mark={hw.subject.charAt(0)}
                  markTone={hw.status === 'Submitted' ? 'green' : 'gold'}
                  title={`${hw.className} · ${hw.subject}`}
                  meta={<><span>{tr(hw.title)}</span><span>{lang === 'ur' ? 'آخری تاریخ' : 'Due'} {formatDate(hw.dueDate || hw.due, lang)}</span></>}
                  action={<Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>}
                />
              ))}
            </div>
          </Panel>
          </div>

          <div>
            <Panel
              eyebrow={lang === 'ur' ? 'فوری' : 'Quick'}
              title={lang === 'ur' ? 'اساتذہ کے اوزار' : 'Faculty tools'}
            >
              <div className="portal-actions">
                <QuickAction href="/teacher/attendance" icon="checkCircle" label={lang === 'ur' ? 'حاضری لگائیں' : 'Mark attendance'} hint={lang === 'ur' ? 'ایک کلک میں' : 'One tap roll call'} />
                <QuickAction onClick={() => setHwOpen(true)} icon="clipboard" label={lang === 'ur' ? 'ہوم ورک دیں' : 'Assign homework'} hint={lang === 'ur' ? 'طلبہ کو فوراً' : 'Syncs instantly'} />
                <QuickAction onClick={() => setLecOpen(true)} icon="video" label={lang === 'ur' ? 'لیکچر اپلوڈ' : 'Upload lecture'} hint={lang === 'ur' ? 'ویڈیو یا نوٹس' : 'Video or notes'} />
                <QuickAction href="/timetable" icon="clock" label={lang === 'ur' ? 'ٹائم ٹیبل' : 'Timetable'} hint={lang === 'ur' ? 'ہفتہ وار شیڈول' : 'Weekly grid'} />
              </div>
            </Panel>

            <Panel
              eyebrow={lang === 'ur' ? 'کلاس ہیلتھ' : 'Class health'}
              title={lang === 'ur' ? 'حاضری کا خلاصہ' : 'Attendance summary'}
            >
              {students.length ? (
                <>
                  <div className="portal-soft" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    {avgAttendance == null ? (
                      <p style={{ color: 'var(--muted)', margin: 0 }}>
                        {lang === 'ur'
                          ? 'ابھی آپ کی جماعتوں کا کوئی حاضری ریکارڈ موجود نہیں۔'
                          : 'No attendance records have been logged for your classes yet.'}
                      </p>
                    ) : (
                      <>
                        <ProgressRing value={avgAttendance} size={92} label={lang === 'ur' ? 'حاضری' : 'Attendance'} />
                        <div>
                          <b style={{ display: 'block', color: 'var(--ink)', fontSize: '0.95rem' }}>
                            {lang === 'ur' ? 'اوسط حاضری' : 'Average attendance'}
                          </b>
                          <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                            {lang === 'ur'
                              ? `آپ کی جماعتوں کے ${attendanceStudents.length} طلبہ کی اوسط`
                              : `${avgAttendance}% across ${attendanceStudents.length} students with records`}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="portal-list" style={{ marginTop: 14 }}>
                    {classes.filter((c) => c.students > 0).map((c) => (
                      <PortalRow
                        key={c.name}
                        mark={c.name.charAt(0)}
                        markTone={c.attendance == null ? 'gold' : c.attendance >= 90 ? 'green' : 'gold'}
                        title={c.name}
                        meta={sectionLabel(c.section, lang)}
                        action={
                          <Badge tone={c.attendance == null ? 'amber' : c.attendance >= 90 ? 'green' : 'amber'}>
                            {c.attendance == null ? '—' : `${c.attendance}%`}
                          </Badge>
                        }
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur' ? 'آپ کی جماعتوں میں ابھی کوئی طالب علم درج نہیں۔' : 'No students are enrolled in your assigned classes yet.'}
                </p>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'classes' && (
        <Panel className="portal-panel">
          <div className="toolbar">
            <h3>{lang === 'ur' ? 'طلبہ کی فہرست' : 'Assigned Class Students'}</h3>
            <FilterChips
              items={[
                { value: 'All', label: lang === 'ur' ? 'سب' : 'All' },
                { value: 'Primary', label: lang === 'ur' ? 'پرائمری' : 'Primary' },
                { value: 'Middle', label: lang === 'ur' ? 'مڈل' : 'Middle' },
                { value: 'Secondary', label: lang === 'ur' ? 'سیکنڈری' : 'Secondary' },
              ]}
              active={sectionFilter}
              onSelect={setSectionFilter}
            />
          </div>
          <Table
            columns={[
              { key: 'id', label: lang === 'ur' ? 'آئی ڈی' : 'ID' },
              { key: 'name', label: lang === 'ur' ? 'طالب علم کا نام' : 'Student Name' },
              { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.section, lang) },
              { key: 'attendancePct', label: lang === 'ur' ? 'حاضری' : 'Attendance', numeric: true, render: (r) => <span className="num">{r.attendancePct == null ? '—' : `${r.attendancePct}%`}</span> },
              { key: 'avgMarks', label: lang === 'ur' ? 'اوسط نمبر' : 'Avg Score', numeric: true, render: (r) => <strong className="num">{r.avgMarks}%</strong> },
            ]}
            rows={classStudents}
          />
        </Panel>
      )}

      {tab === 'homework' && (
        <Panel className="portal-panel">
          <div className="card-head">
            <h3>{lang === 'ur' ? 'ہوم ورک اور اسائنمنٹس' : 'Homework & Assignments'}</h3>
            <Button size="sm" onClick={() => setHwOpen(true)}>
              <Icon name="plus" size={15} /> {lang === 'ur' ? 'نیا ہوم ورک' : 'New Assignment'}
            </Button>
          </div>
          <Table
            columns={[
              { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
              { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
              { key: 'title', label: lang === 'ur' ? 'اسائنمنٹ' : 'Assignment', render: (r) => tr(r.title) },
              { key: 'due', label: lang === 'ur' ? 'آخری تاریخ' : 'Due Date', render: (r) => formatDate(r.dueDate || r.due, lang) },
              {
                key: 'status',
                label: lang === 'ur' ? 'حالت' : 'Status',
                render: (r) => <Badge tone={r.status === 'Submitted' ? 'green' : 'amber'}>{statusLabel(r.status, lang)}</Badge>,
              },
            ]}
            rows={homework}
          />
        </Panel>
      )}

      {tab === 'marks' && (
        <Panel className="portal-panel">
          <div className="card-head">
            <div>
              <h3>{lang === 'ur' ? 'امتحانی نمبروں کا اندراج' : 'Gradebook & Marks Entry'}</h3>
              <p>{lang === 'ur' ? 'کسی بھی طالب علم کے نمبر اپ ڈیٹ کرنے پر رزلٹ کارڈ خودکار اپ ڈیٹ ہو گا۔' : 'Updates reflect immediately in Results, Principal & Parent portals.'}</p>
            </div>
          </div>
          <Table
            columns={[
              { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
              { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
              { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
              { key: 'marks', label: lang === 'ur' ? 'نمبر' : 'Marks', numeric: true, render: (r) => <strong className="num">{r.marks}/{r.total}</strong> },
              { key: 'grade', label: lang === 'ur' ? 'گریڈ' : 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
              {
                key: 'edit',
                label: lang === 'ur' ? 'تبدیلی' : 'Update',
                render: (r) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditResult(r);
                      setMarkVal(r.marks);
                    }}
                  >
                    <Icon name="edit" size={14} /> {lang === 'ur' ? 'ترمیم' : 'Edit'}
                  </Button>
                ),
              },
            ]}
            rows={results}
          />
        </Panel>
      )}

      {tab === 'lectures' && (
        <Panel className="portal-panel">
          <div className="card-head">
            <h3>{lang === 'ur' ? 'ریکارڈڈ لیکچرز اور نوٹس' : 'Uploaded Learning Materials'}</h3>
            <Button size="sm" onClick={() => setLecOpen(true)}>
              <Icon name="plus" size={15} /> {lang === 'ur' ? 'لیکچر شامل کریں' : 'Add Lecture'}
            </Button>
          </div>
          <Table
            columns={[
              { key: 'level', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.level, lang) },
              { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
              { key: 'title', label: lang === 'ur' ? 'سبق کا عنوان' : 'Lesson Title', render: (r) => tr(r.title) },
              { key: 'duration', label: lang === 'ur' ? 'دورانیہ' : 'Duration', numeric: true, render: (r) => lang === 'ur' ? String(r.duration).replace('min', 'منٹ') : r.duration },
              { key: 'teacher', label: lang === 'ur' ? 'فیکلٹی' : 'Faculty' },
            ]}
            rows={lectures}
          />
        </Panel>
      )}

      {tab === 'messages' && (
        <Panel
          eyebrow={lang === 'ur' ? 'پیغامات' : 'Inbox'}
          title={lang === 'ur' ? 'والدین کی طرف سے پیغامات' : 'Messages from parents'}
          action={<Badge tone={messages.some((m) => !m.readAt) ? 'amber' : 'green'}>
            {messages.filter((m) => !m.readAt).length} {lang === 'ur' ? 'غیر پڑھے' : 'unread'}
          </Badge>}
        >
          <div className="portal-list">
            {!messages.length && (
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                {lang === 'ur' ? 'ابھی والدین کی طرف سے کوئی پیغام نہیں آیا۔' : 'No messages from parents yet.'}
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className="portal-row" style={{ alignItems: 'flex-start' }}>
                <span className="pr-mark purple" aria-hidden="true">{(m.senderName || 'P').charAt(0)}</span>
                <div className="pr-body">
                  <span className="pr-title">{m.senderName || (lang === 'ur' ? 'والدین' : 'Parent')}</span>
                  <p style={{ margin: '4px 0', color: 'var(--ink)', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{m.body}</p>
                  <span className="pr-meta">{formatDate(m.createdAt, lang)}</span>
                </div>
                <div className="pr-action">
                  {m.readAt ? (
                    <Badge tone="green">{lang === 'ur' ? 'پڑھا گیا' : 'Read'}</Badge>
                  ) : (
                    <Button size="sm" variant="ghost" disabled={markingId === m.id} onClick={() => markMessageRead(m.id)}>
                      {markingId === m.id
                        ? (lang === 'ur' ? 'نشان زد ہو رہا ہے…' : 'Marking…')
                        : (lang === 'ur' ? 'پڑھا ہوا نشان زد کریں' : 'Mark read')}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Modal open={hwOpen} onClose={() => setHwOpen(false)} title={lang === 'ur' ? 'نیا ہوم ورک تفویض کریں' : 'Assign New Homework'}>
        <form onSubmit={submitHw}>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'سیکشن' : 'Section'} htmlFor="hw-sec">
              <Select id="hw-sec" value={hwForm.section} onChange={(e) => setHwForm({ ...hwForm, section: e.target.value })}>
                <option value="Primary">{sectionLabel('primary', lang)}</option>
                <option value="Middle">{sectionLabel('middle', lang)}</option>
                <option value="Secondary">{sectionLabel('secondary', lang)}</option>
              </Select>
            </FormField>
            <FormField label={lang === 'ur' ? 'جماعت' : 'Class'} htmlFor="hw-cls">
              <Input id="hw-cls" value={hwForm.className} onChange={(e) => setHwForm({ ...hwForm, className: e.target.value })} />
            </FormField>
          </div>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'مضمون' : 'Subject'} htmlFor="hw-sub">
              <Input id="hw-sub" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} />
            </FormField>
            <FormField label={lang === 'ur' ? 'آخری تاریخ' : 'Due Date'} htmlFor="hw-due">
              <Input id="hw-due" type="date" value={hwForm.due} onChange={(e) => setHwForm({ ...hwForm, due: e.target.value })} />
            </FormField>
          </div>
          <FormField label={lang === 'ur' ? 'اسائنمنٹ کی ہدایات' : 'Assignment Instructions'} htmlFor="hw-title" required>
            <Input
              id="hw-title"
              value={hwForm.title}
              onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
              placeholder={lang === 'ur' ? 'مثلاً باب 4 کے مشقی سوالات حل کریں' : 'e.g., Solve Chapter 4 Practice Questions'}
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setHwOpen(false)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</Button>
            <Button type="submit">{lang === 'ur' ? 'ہوم ورک دیں' : 'Assign Homework'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={lecOpen} onClose={() => setLecOpen(false)} title={lang === 'ur' ? 'ریکارڈڈ لیکچر اپلوڈ کریں' : 'Upload Recorded Lecture'}>
        <form onSubmit={submitLec}>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'سیکشن' : 'Section'} htmlFor="lc-lvl">
              <Select id="lc-lvl" value={lecForm.level} onChange={(e) => setLecForm({ ...lecForm, level: e.target.value })}>
                <option value="Primary">{sectionLabel('primary', lang)}</option>
                <option value="Middle">{sectionLabel('middle', lang)}</option>
                <option value="Secondary">{sectionLabel('secondary', lang)}</option>
              </Select>
            </FormField>
            <FormField label={lang === 'ur' ? 'مضمون' : 'Subject'} htmlFor="lc-sub">
              <Input id="lc-sub" value={lecForm.subject} onChange={(e) => setLecForm({ ...lecForm, subject: e.target.value })} />
            </FormField>
          </div>
          <FormField label={lang === 'ur' ? 'لیکچر کا عنوان' : 'Lecture Title'} htmlFor="lc-title" required>
            <Input
              id="lc-title"
              value={lecForm.title}
              onChange={(e) => setLecForm({ ...lecForm, title: e.target.value })}
              placeholder={lang === 'ur' ? 'مثلاً دو درجی مساوات کی بصری وضاحت' : 'e.g., Quadratic Equations Visual Guide'}
            />
          </FormField>
          <FormField label={lang === 'ur' ? 'دورانیہ' : 'Duration'} htmlFor="lc-dur">
            <Input id="lc-dur" value={lecForm.duration} onChange={(e) => setLecForm({ ...lecForm, duration: e.target.value })} />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setLecOpen(false)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</Button>
            <Button type="submit">{lang === 'ur' ? 'لیکچر شائع کریں' : 'Publish Lecture'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editResult)} onClose={() => setEditResult(null)} title={lang === 'ur' ? 'طالب علم کے نمبر اپ ڈیٹ کریں' : 'Update Student Marks'}>
        {editResult && (
          <form onSubmit={submitMarks}>
            <p style={{ marginBottom: 12 }}>
              <strong>{editResult.studentName}</strong> — {editResult.subject} ({editResult.className})
            </p>
            <FormField label={lang === 'ur' ? 'نمبر (100 میں سے)' : 'Marks (Out of 100)'} htmlFor="mk-score">
              <Input
                id="mk-score"
                type="number"
                min={0}
                max={100}
                value={markVal}
                onChange={(e) => setMarkVal(e.target.value)}
              />
            </FormField>
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setEditResult(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</Button>
              <Button type="submit">{lang === 'ur' ? 'نمبر محفوظ کریں' : 'Save Marks'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
