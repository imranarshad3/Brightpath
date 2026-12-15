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

  const [tab, setTab] = useState('overview');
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
  const avgAttendance = Math.round(
    students.reduce((sum, s) => sum + (s.attendancePct || 0), 0) / Math.max(1, students.length)
  );

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'استاد ڈیش بورڈ' : 'Teacher Home' },
    { key: 'classes', icon: 'users', label: lang === 'ur' ? 'میری کلاسز' : 'My Classes' },
    { key: 'homework', icon: 'clipboard', label: lang === 'ur' ? 'ہوم ورک تفویض' : 'Homework' },
    { key: 'marks', icon: 'chart', label: lang === 'ur' ? 'نمبروں کا اندراج' : 'Enter Marks' },
    { key: 'lectures', icon: 'video', label: lang === 'ur' ? 'لیکچرز و مواد' : 'Lectures & Notes' },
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
      roleLabel={lang === 'ur' ? 'ریاضی فیکلٹی' : 'Mathematics Faculty'}
      avatarTone="purple"
    >
      <PortalHero
        eyebrow={lang === 'ur' ? 'اساتذہ پورٹل · سیشن 2026' : 'Faculty portal · Session 2026'}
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
                        {slot.section}
                      </Badge>
                    </>
                  }
                  action={<Badge tone="green">{lang === 'ur' ? 'تیار' : 'Ready'}</Badge>}
                />
              ))}
            </div>
            <div style={{ marginTop: 18 }}>
              <PortalNote title={lang === 'ur' ? 'آج کی توجہ' : "Today's focus"}>
                {lang === 'ur'
                  ? 'کلاس 7-A میں کسر اعشاری کے سوالات کل جمع کرائے جائیں گے۔'
                  : 'Class 7-A fraction worksheets are collected today — mark the pending five before period five.'}
              </PortalNote>
            </div>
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
              {homework.slice(0, 4).map((hw) => (
                <PortalRow
                  key={hw.id}
                  mark={hw.subject.charAt(0)}
                  markTone={hw.status === 'Submitted' ? 'green' : 'gold'}
                  title={`${hw.className} · ${hw.subject}`}
                  meta={<><span>{tr(hw.title)}</span><span>{lang === 'ur' ? 'آخری تاریخ' : 'Due'} {hw.due}</span></>}
                  action={<Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{hw.status}</Badge>}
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
              title={lang === 'ur' ? 'حاضری کا رجحان' : 'Attendance trend'}
            >
              <div className="portal-soft" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <ProgressRing value={avgAttendance} size={92} label="Attendance" />
                <div>
                  <b style={{ display: 'block', color: 'var(--ink)', fontSize: '0.95rem' }}>
                    {lang === 'ur' ? 'اوسط حاضری' : 'Average attendance'}
                  </b>
                  <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                    {lang === 'ur' ? `اس ہفتے ${avgAttendance}%` : `${avgAttendance}% across all assigned sections`}
                  </span>
                </div>
              </div>
              <div className="portal-list" style={{ marginTop: 14 }}>
                <PortalRow mark="P" markTone="green" title={lang === 'ur' ? 'پرائمری' : 'Primary'} meta="PG – Class 4" action={<Badge tone="green">96%</Badge>} />
                <PortalRow mark="M" markTone="blue" title={lang === 'ur' ? 'مڈل' : 'Middle'} meta="Class 5 – 8" action={<Badge tone="amber">91%</Badge>} />
                <PortalRow mark="S" markTone="rose" title={lang === 'ur' ? 'ثانوی' : 'Secondary'} meta="Class 9 – 10" action={<Badge tone="purple">88%</Badge>} />
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'classes' && (
        <Panel className="portal-panel">
          <div className="toolbar">
            <h3>{lang === 'ur' ? 'طلبہ کی فہرست' : 'Assigned Class Students'}</h3>
            <FilterChips
              items={['All', 'Primary', 'Middle', 'Secondary']}
              active={sectionFilter}
              onSelect={setSectionFilter}
            />
          </div>
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'name', label: 'Student Name' },
              { key: 'className', label: 'Class' },
              { key: 'section', label: 'Section' },
              { key: 'attendancePct', label: 'Attendance', numeric: true, render: (r) => <span className="num">{r.attendancePct}%</span> },
              { key: 'avgMarks', label: 'Avg Score', numeric: true, render: (r) => <strong className="num">{r.avgMarks}%</strong> },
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
              { key: 'className', label: 'Class' },
              { key: 'subject', label: 'Subject' },
              { key: 'title', label: 'Assignment', render: (r) => tr(r.title) },
              { key: 'due', label: 'Due Date' },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Badge tone={r.status === 'Submitted' ? 'green' : 'amber'}>{r.status}</Badge>,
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
              { key: 'studentName', label: 'Student' },
              { key: 'className', label: 'Class' },
              { key: 'subject', label: 'Subject' },
              { key: 'marks', label: 'Marks', numeric: true, render: (r) => <strong className="num">{r.marks}/{r.total}</strong> },
              { key: 'grade', label: 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
              {
                key: 'edit',
                label: 'Update',
                render: (r) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditResult(r);
                      setMarkVal(r.marks);
                    }}
                  >
                    <Icon name="edit" size={14} /> Edit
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
              { key: 'level', label: 'Section' },
              { key: 'subject', label: 'Subject' },
              { key: 'title', label: 'Lesson Title', render: (r) => tr(r.title) },
              { key: 'duration', label: 'Duration', numeric: true },
              { key: 'teacher', label: 'Faculty' },
            ]}
            rows={lectures}
          />
        </Panel>
      )}

      <Modal open={hwOpen} onClose={() => setHwOpen(false)} title="Assign New Homework">
        <form onSubmit={submitHw}>
          <div className="grid grid-2">
            <FormField label="Section" htmlFor="hw-sec">
              <Select id="hw-sec" value={hwForm.section} onChange={(e) => setHwForm({ ...hwForm, section: e.target.value })}>
                <option value="Primary">Primary (PG – 4)</option>
                <option value="Middle">Middle (5 – 8)</option>
                <option value="Secondary">Secondary (9 – 10)</option>
              </Select>
            </FormField>
            <FormField label="Class" htmlFor="hw-cls">
              <Input id="hw-cls" value={hwForm.className} onChange={(e) => setHwForm({ ...hwForm, className: e.target.value })} />
            </FormField>
          </div>
          <div className="grid grid-2">
            <FormField label="Subject" htmlFor="hw-sub">
              <Input id="hw-sub" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} />
            </FormField>
            <FormField label="Due Date" htmlFor="hw-due">
              <Input id="hw-due" type="date" value={hwForm.due} onChange={(e) => setHwForm({ ...hwForm, due: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Assignment Instructions" htmlFor="hw-title" required>
            <Input
              id="hw-title"
              value={hwForm.title}
              onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
              placeholder="e.g., Solve Chapter 4 Practice Questions"
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setHwOpen(false)}>Cancel</Button>
            <Button type="submit">Assign Homework</Button>
          </div>
        </form>
      </Modal>

      <Modal open={lecOpen} onClose={() => setLecOpen(false)} title="Upload Recorded Lecture">
        <form onSubmit={submitLec}>
          <div className="grid grid-2">
            <FormField label="Section" htmlFor="lc-lvl">
              <Select id="lc-lvl" value={lecForm.level} onChange={(e) => setLecForm({ ...lecForm, level: e.target.value })}>
                <option value="Primary">Primary (PG – 4)</option>
                <option value="Middle">Middle (5 – 8)</option>
                <option value="Secondary">Secondary (9 – 10)</option>
              </Select>
            </FormField>
            <FormField label="Subject" htmlFor="lc-sub">
              <Input id="lc-sub" value={lecForm.subject} onChange={(e) => setLecForm({ ...lecForm, subject: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Lecture Title" htmlFor="lc-title" required>
            <Input
              id="lc-title"
              value={lecForm.title}
              onChange={(e) => setLecForm({ ...lecForm, title: e.target.value })}
              placeholder="e.g., Quadratic Equations Visual Guide"
            />
          </FormField>
          <FormField label="Duration" htmlFor="lc-dur">
            <Input id="lc-dur" value={lecForm.duration} onChange={(e) => setLecForm({ ...lecForm, duration: e.target.value })} />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setLecOpen(false)}>Cancel</Button>
            <Button type="submit">Publish Lecture</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editResult)} onClose={() => setEditResult(null)} title="Update Student Marks">
        {editResult && (
          <form onSubmit={submitMarks}>
            <p style={{ marginBottom: 12 }}>
              <strong>{editResult.studentName}</strong> — {editResult.subject} ({editResult.className})
            </p>
            <FormField label="Marks (Out of 100)" htmlFor="mk-score">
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
              <Button variant="ghost" onClick={() => setEditResult(null)}>Cancel</Button>
              <Button type="submit">Save Marks</Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
