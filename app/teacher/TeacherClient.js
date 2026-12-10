'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import {
  Badge,
  Button,
  Card,
  FilterChips,
  FormField,
  Input,
  Modal,
  Select,
  Table,
} from '../../components/ui';

export default function TeacherClient() {
  const {
    lang,
    tr,
    students,
    homework,
    addHomework,
    lectures,
    addLecture,
    results,
    updateResultMarks,
    showToast,
  } = useApp();

  const [tab, setTab] = useState('overview');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [hwOpen, setHwOpen] = useState(false);
  const [hwForm, setHwForm] = useState({ section: 'Middle', className: 'Class 7-A', subject: 'Mathematics', title: '', due: '10 Dec 2026' });
  const [lecOpen, setLecOpen] = useState(false);
  const [lecForm, setLecForm] = useState({ level: 'Middle', subject: 'Mathematics', title: '', duration: '22:00' });
  const [editResult, setEditResult] = useState(null);
  const [markVal, setMarkVal] = useState(90);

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

  const submitHw = (e) => {
    e.preventDefault();
    if (!hwForm.title.trim()) {
      showToast(lang === 'ur' ? 'ہوم ورک کا عنوان درج کریں' : 'Enter homework title');
      return;
    }
    addHomework(hwForm);
    setHwOpen(false);
    setHwForm({ section: 'Middle', className: 'Class 7-A', subject: 'Mathematics', title: '', due: '10 Dec 2026' });
    showToast(lang === 'ur' ? 'نیا ہوم ورک تفویض کر دیا گیا!' : 'Homework assigned and synced to student portals!');
  };

  const submitLec = (e) => {
    e.preventDefault();
    if (!lecForm.title.trim()) {
      showToast(lang === 'ur' ? 'لیکچر کا عنوان درج کریں' : 'Enter lecture title');
      return;
    }
    addLecture({ ...lecForm, teacher: 'Ms. Hina Tariq' });
    setLecOpen(false);
    setLecForm({ level: 'Middle', subject: 'Mathematics', title: '', duration: '22:00' });
    showToast(lang === 'ur' ? 'ریکارڈڈ لیکچر شائع ہو گیا!' : 'Lecture published to student LMS!');
  };

  const submitMarks = (e) => {
    e.preventDefault();
    if (!editResult) return;
    updateResultMarks(editResult.id, markVal);
    showToast(
      lang === 'ur'
        ? `${editResult.studentName} کے نمبر اپ ڈیٹ ہو گئے`
        : `Saved marks for ${editResult.studentName} (${markVal}/100)`
    );
    setEditResult(null);
  };

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who="Ms. Hina Tariq"
      roleLabel={lang === 'ur' ? 'ریاضی فیکلٹی' : 'Mathematics Faculty'}
      avatarTone="purple"
    >
      <div className="dash-header">
        <div>
          <h1>{lang === 'ur' ? 'ٹیچر پورٹل' : 'Teacher Workspace'}</h1>
          <p>
            {lang === 'ur'
              ? 'روزانہ حاضری، ہوم ورک، لیکچرز اور امتحانی نمبرز کا اندراج'
              : 'Manage daily attendance, homework assignments, recorded lessons, and gradebook marks.'}
          </p>
        </div>
        <div className="actions-row">
          <Link href="/teacher/attendance" className="btn btn-sm">
            <Icon name="checkCircle" size={16} />
            {lang === 'ur' ? 'حاضری لگائیں' : 'Mark Attendance'}
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setHwOpen(true)}>
            <Icon name="plus" size={16} />
            {lang === 'ur' ? 'ہوم ورک دیں' : 'Assign Homework'}
          </Button>
        </div>
      </div>

      <div className="stat-row">
        <StatCard
          label={lang === 'ur' ? 'تفویض شدہ طلبہ' : 'Class Roster'}
          value={students.length}
          delta="PG – Class 10 batches"
          icon="users"
          tile="tile-purple"
        />
        <StatCard
          label={lang === 'ur' ? 'کل ہوم ورک' : 'Active Assignments'}
          value={homework.length}
          delta={`${homework.filter((h) => h.status === 'Pending').length} pending review`}
          icon="clipboard"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'اپلوڈ شدہ لیکچرز' : 'Published Lectures'}
          value={lectures.length}
          delta="LMS Library synced"
          icon="video"
          tile="tile-blue"
        />
        <StatCard
          label={lang === 'ur' ? 'ریکارڈ شدہ نتائج' : 'Graded Assessments'}
          value={results.length}
          delta="Live gradebook"
          icon="chart"
          tile="tile-green"
        />
      </div>

      {tab === 'overview' && (
        <div className="grid grid-2">
          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'آج کا تدریسی شیڈول' : "Today's Class Schedule"}</h3>
              <Link href="/teacher/attendance" className="text-link">
                {lang === 'ur' ? 'حاضری صفحہ' : 'Open Register →'}
              </Link>
            </div>
            <div className="list-stack">
              <div className="row-item">
                <div>
                  <strong>08:30 AM — Mathematics (Class 4-A)</strong>
                  <small>Room 104 • Topic: Fractions & Shapes (Primary)</small>
                </div>
                <Badge tone="purple">Primary</Badge>
              </div>
              <div className="row-item">
                <div>
                  <strong>10:15 AM — Mathematics (Class 7-A)</strong>
                  <small>Room 202 • Topic: Linear Algebra Ch 5 (Middle)</small>
                </div>
                <Badge tone="blue">Middle</Badge>
              </div>
              <div className="row-item">
                <div>
                  <strong>12:00 PM — Matric Math Lab (Class 10-A)</strong>
                  <small>Room 305 • Past Paper Trigonometry Review</small>
                </div>
                <Badge tone="green">Secondary</Badge>
              </div>
            </div>
          </Card>

          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'فوری اساتذہ کارروائیاں' : 'Quick Faculty Tools'}</h3>
            </div>
            <div className="list-stack">
              <div className="row-item">
                <div>
                  <strong>{lang === 'ur' ? 'روزانہ حاضری رجسٹر' : 'Daily Roll Call Register'}</strong>
                  <small>{lang === 'ur' ? 'حاضر، غیر حاضر یا تاخیر نشان زد کریں' : 'Mark Present, Absent, or Late in 1 click'}</small>
                </div>
                <Link href="/teacher/attendance" className="btn btn-sm">
                  {lang === 'ur' ? 'کھولیں' : 'Open'}
                </Link>
              </div>
              <div className="row-item">
                <div>
                  <strong>{lang === 'ur' ? 'نیا ہوم ورک بنائیں' : 'Assign New Homework'}</strong>
                  <small>{lang === 'ur' ? 'براہِ راست طلبہ کے پورٹل میں نظر آئے گا' : 'Instant sync to Student & Parent views'}</small>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setHwOpen(true)}>
                  + {lang === 'ur' ? 'تفویض کریں' : 'Assign'}
                </Button>
              </div>
              <div className="row-item">
                <div>
                  <strong>{lang === 'ur' ? 'لیکچر / مواد اپلوڈ' : 'Upload Recorded Lecture'}</strong>
                  <small>{lang === 'ur' ? 'ویڈیو اور نوٹس شامل کریں' : 'Add video lesson & study material'}</small>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setLecOpen(true)}>
                  + {lang === 'ur' ? 'شامل کریں' : 'Upload'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'classes' && (
        <Card>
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
        </Card>
      )}

      {tab === 'homework' && (
        <Card>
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
        </Card>
      )}

      {tab === 'marks' && (
        <Card>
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
        </Card>
      )}

      {tab === 'lectures' && (
        <Card>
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
        </Card>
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
              <Input id="hw-due" value={hwForm.due} onChange={(e) => setHwForm({ ...hwForm, due: e.target.value })} />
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
