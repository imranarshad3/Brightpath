'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import Sidebar from '../../components/Sidebar';
import AdmissionWorkflow from '../../components/AdmissionWorkflow';
import StatCard from '../../components/StatCard';
import {
  Badge,
  BarChart,
  Button,
  Card,
  ConfirmDialog,
  FilterChips,
  FormField,
  Input,
  Modal,
  Pagination,
  ProgressBar,
  SearchBar,
  Select,
  Table,
} from '../../components/ui';
import { EXAM_SCHEDULE_SECONDARY, ROLE_PERMISSIONS } from '@/lib/schoolData';
import { useProfile } from '../../lib/useProfile';

const EMPTY = [];

const WEEK_DATA = [
  { label: 'Mon', primary: 94, secondary: 6 },
  { label: 'Tue', primary: 96, secondary: 4 },
  { label: 'Wed', primary: 91, secondary: 9 },
  { label: 'Thu', primary: 95, secondary: 5 },
  { label: 'Fri', primary: 93, secondary: 7 },
  { label: 'Sat', primary: 89, secondary: 11 },
];

export default function AdminClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const { profile } = useProfile(initialProfile);
  const students = data?.students || EMPTY;
  const teachers = data?.teachers || EMPTY;
  const parents = data?.parents || EMPTY;
  const fees = data?.fees || EMPTY;
  const notices = data?.notices || EMPTY;

  async function callApi(url, method, body) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`${method} ${url} failed`);
    router.refresh();
  }

  const addStudent = (form) =>
    callApi('/api/profiles', 'POST', {
      role: 'student',
      name: form.name,
      className: form.className,
      section: form.section,
      phone: form.phone,
    });

  const updateStudent = (id, form) =>
    callApi(`/api/profiles/${id}`, 'PATCH', {
      name: form.name,
      className: form.className,
      section: form.section,
      phone: form.phone,
    });

  const deleteStudent = (id) => callApi(`/api/profiles/${id}`, 'DELETE');

  const addTeacher = (form) =>
    callApi('/api/profiles', 'POST', {
      role: 'teacher',
      name: form.name,
      email: form.email,
    });

  const recordFeePayment = (id, method) =>
    callApi('/api/fees/pay', 'POST', { invoiceId: id, paymentMethod: method });

  const [activeTab, setActiveTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [stuForm, setStuForm] = useState({ name: '', className: 'Class 4-A', section: 'Primary', parent: '', phone: '' });

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [tchForm, setTchForm] = useState({ name: '', subject: 'Mathematics', classes: 'Class 7-A', email: '' });

  const collectedFees = fees.reduce((sum, f) => sum + f.paidAmount, 0);
  const pendingFees = fees.filter((f) => f.status !== 'Paid');
  const avgAttendance = students.length
    ? Math.round(students.reduce((s, st) => s + st.attendancePct, 0) / students.length)
    : 94;

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (sectionFilter !== 'All' && s.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.parent.toLowerCase().includes(q)
      );
    });
  }, [students, query, sectionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedStudents = filteredStudents.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAddStudent = () => {
    setEditingStudent(null);
    setStuForm({ name: '', className: 'Class 4-A', section: 'Primary', parent: '', phone: '' });
    setStudentModalOpen(true);
  };

  const openEditStudent = (stu) => {
    setEditingStudent(stu);
    setStuForm({
      name: stu.name,
      className: stu.className,
      section: stu.section,
      parent: stu.parent,
      phone: stu.phone,
    });
    setStudentModalOpen(true);
  };

  const saveStudent = async (e) => {
    e.preventDefault();
    if (!stuForm.name.trim()) {
      showToast(lang === 'ur' ? 'طالب علم کا نام درج کریں' : 'Student name is required');
      return;
    }
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, stuForm);
        showToast(lang === 'ur' ? `${stuForm.name} کا ریکارڈ اپ ڈیٹ ہو گیا` : `Updated ${stuForm.name}`);
      } else {
        await addStudent(stuForm);
        showToast(lang === 'ur' ? `${stuForm.name} کو داخل کر لیا گیا` : `Enrolled ${stuForm.name}`);
      }
      setStudentModalOpen(false);
    } catch {
      showToast(lang === 'ur' ? 'ریکارڈ محفوظ نہیں ہو سکا' : 'Could not save the record');
    }
  };

  const saveTeacher = async (e) => {
    e.preventDefault();
    if (!tchForm.name.trim()) return;
    try {
      await addTeacher(tchForm);
      setTeacherModalOpen(false);
      setTchForm({ name: '', subject: 'Mathematics', classes: 'Class 7-A', email: '' });
      showToast(lang === 'ur' ? 'نیا استاد شامل کر لیا گیا' : `Added ${tchForm.name} to faculty`);
    } catch {
      showToast(lang === 'ur' ? 'استاد شامل نہیں ہو سکا' : 'Could not add the teacher');
    }
  };

  const studentColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: lang === 'ur' ? 'نام' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    {
      key: 'section',
      label: lang === 'ur' ? 'سیکشن' : 'Section',
      render: (r) => (
        <Badge tone={r.section === 'Primary' ? 'purple' : r.section === 'Middle' ? 'blue' : 'green'}>
          {r.section}
        </Badge>
      ),
    },
    { key: 'attendancePct', label: lang === 'ur' ? 'حاضری' : 'Attendance', numeric: true, render: (r) => <span className="num">{r.attendancePct}%</span> },
    {
      key: 'feeStatus',
      label: lang === 'ur' ? 'فیس' : 'Fee Status',
      render: (r) => (
        <Badge tone={r.feeStatus === 'Paid' ? 'green' : r.feeStatus === 'Overdue' ? 'red' : 'amber'}>
          {r.feeStatus}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: lang === 'ur' ? 'عمل' : 'Actions',
      render: (r) => (
        <div className="actions-row">
          <Button variant="ghost" size="sm" onClick={() => openEditStudent(r)} aria-label={`Edit ${r.name}`}>
            <Icon name="edit" size={14} />
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(r)} aria-label={`Delete ${r.name}`}>
            <Icon name="trash" size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="container page">
      <div className="dash">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          who={profile?.full_name || 'Admin'}
          role={lang === 'ur' ? 'ایڈمن / مالک' : 'Admin / Owner'}
        />

        <div className="dash-main">
          <div className="dash-header">
            <div>
              <h1>{lang === 'ur' ? 'خوش آمدید، ایڈمن! 👋' : 'Welcome Back, Admin! 👋'}</h1>
              <p>
                {lang === 'ur'
                  ? 'آج آپ کے اسکول میں یہ سب ہو رہا ہے۔'
                  : "Here's what's happening at your school today."}
              </p>
            </div>
            <div className="actions-row">
              <span className="date-pill num" suppressHydrationWarning>
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <Button size="sm" onClick={openAddStudent}>
                <Icon name="plus" size={16} />
                {lang === 'ur' ? 'نیا طالب علم' : 'Add Student'}
              </Button>
              <Link href="/principal" className="btn btn-ghost btn-sm">
                {lang === 'ur' ? 'پرنسپل پورٹل' : 'Principal View'}
              </Link>
            </div>
          </div>

          <div className="stat-row">
            <StatCard label={lang === 'ur' ? 'کل طلبہ' : 'Total Students'} value={students.length.toLocaleString()} icon="users" tile="tile-purple" />
            <StatCard label={lang === 'ur' ? 'اوسط حاضری' : 'Average Attendance'} value={`${avgAttendance}%`} icon="checkCircle" tile="tile-green" />
            <StatCard label={lang === 'ur' ? 'فیس وصولی' : 'Fee Collection'} value={`Rs. ${collectedFees.toLocaleString()}`} icon="wallet" tile="tile-amber" />
            <StatCard label={lang === 'ur' ? 'فیس نادہندگان' : 'Fee Defaulters'} value={pendingFees.length} icon="alertTriangle" tile="tile-red" />
          </div>

          {activeTab === 'overview' && (
            <>
              <div className="split-2">
                <Card className="chart-card">
                  <h3 style={{ marginBottom: 12 }}>{lang === 'ur' ? 'ہفتہ وار حاضری' : 'Weekly Attendance'}</h3>
                  <BarChart
                    data={data?.weeklyAttendance?.length ? data.weeklyAttendance : WEEK_DATA}
                    primaryLabel={lang === 'ur' ? 'حاضر' : 'Present'}
                    secondaryLabel={lang === 'ur' ? 'غیر حاضر' : 'Absent'}
                  />
                </Card>

                <Card>
                  <div className="card-head">
                    <h3>{lang === 'ur' ? 'فوری توجہ طلب امور' : 'Needs Attention'}</h3>
                    <button type="button" className="text-link" onClick={() => setActiveTab('fees')}>
                      {lang === 'ur' ? 'سب دیکھیں' : 'View All'} →
                    </button>
                  </div>
                  <div className="list-stack">
                    <div className="warn-row red">
                      <Icon name="alertTriangle" size={18} />
                      <span><b className="num">{pendingFees.length}</b> {lang === 'ur' ? 'طلبہ کی فیس واجب الادا ہے' : 'Students have pending fees'}</span>
                    </div>
                    <div className="warn-row amber">
                      <Icon name="alertTriangle" size={18} />
                      <span><b className="num">{data?.counts?.lowAttendance ?? 0}</b> {lang === 'ur' ? 'طلبہ کی حاضری 85% سے کم ہے' : 'Students below 85% attendance'}</span>
                    </div>
                    <div className="warn-row red">
                      <Icon name="alertTriangle" size={18} />
                      <span><b className="num">{data?.counts?.overdueFees ?? 0}</b> {lang === 'ur' ? 'چالان واجب الادا ہیں' : 'Invoices are overdue'}</span>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="split-2" style={{ marginTop: 20 }}>
                <Card>
                  <div className="card-head">
                    <h3>{lang === 'ur' ? 'حالیہ سرگرمیاں' : 'Recent Activities'}</h3>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('students')}>
                      {lang === 'ur' ? 'طلبہ کی فہرست' : 'Manage Students'}
                    </Button>
                  </div>
                  <div className="list-stack">
                    {notices.slice(0, 3).map((n) => (
                      <div key={n.id} className="row-item">
                        <div>
                          <strong>{tr(n.title)}</strong>
                          <small>{n.date} • {tr(n.categoryLabel)}</small>
                        </div>
                        <Badge tone="purple">{n.audience}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
                <Card className="keep-going">
                  <span className="cheer-star"><Icon name="award" size={26} /></span>
                  <h3>{lang === 'ur' ? 'جاری رکھیں!' : 'Keep Going!'}</h3>
                  <p>{lang === 'ur' ? 'آپ کا اسکول اس ماہ بہترین کارکردگی دکھا رہا ہے۔' : 'Your school is performing great this month.'}</p>
                </Card>
              </div>
            </>
          )}

          {activeTab === 'students' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'طلبہ ڈائریکٹری (CRUD)' : 'Student Directory'}</h3>
                <Button size="sm" onClick={openAddStudent}>
                  <Icon name="plus" size={15} /> {lang === 'ur' ? 'طالب علم شامل کریں' : 'Add Student'}
                </Button>
              </div>
              <div className="toolbar">
                <SearchBar
                  value={query}
                  onChange={(v) => {
                    setQuery(v);
                    setPage(1);
                  }}
                  placeholder={lang === 'ur' ? 'نام، آئی ڈی یا جماعت تلاش کریں…' : 'Search student, ID, parent…'}
                />
                <FilterChips
                  items={[
                    { value: 'All', label: lang === 'ur' ? 'سب' : 'All' },
                    { value: 'Primary', label: 'Primary (PG–4)' },
                    { value: 'Middle', label: 'Middle (5–8)' },
                    { value: 'Secondary', label: 'Secondary (9–10)' },
                  ]}
                  active={sectionFilter}
                  onSelect={(val) => {
                    setSectionFilter(val);
                    setPage(1);
                  }}
                />
              </div>
              <Table columns={studentColumns} rows={pagedStudents} />
              <Pagination
                page={safePage}
                totalPages={totalPages}
                onPageChange={setPage}
                prevLabel={lang === 'ur' ? 'پچھلا' : 'Previous'}
                nextLabel={lang === 'ur' ? 'اگلا' : 'Next'}
              />
            </Card>
          )}

          {activeTab === 'teachers' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'اساتذہ کا عملہ' : 'Faculty & Teachers'}</h3>
                <Button size="sm" onClick={() => setTeacherModalOpen(true)}>
                  <Icon name="plus" size={15} /> {lang === 'ur' ? 'نیا استاد' : 'Add Teacher'}
                </Button>
              </div>
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'name', label: lang === 'ur' ? 'نام' : 'Name' },
                  { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
                  { key: 'classes', label: lang === 'ur' ? 'جماعتیں' : 'Classes' },
                  {
                    key: 'status',
                    label: lang === 'ur' ? 'حالت' : 'Status',
                    render: (r) => <Badge tone={r.status === 'Active' ? 'green' : 'amber'}>{r.status}</Badge>,
                  },
                ]}
                rows={teachers}
              />
            </Card>
          )}

          {activeTab === 'parents' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'والدین ڈائریکٹری' : 'Linked Parents'}</h3>
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'name', label: lang === 'ur' ? 'والدین' : 'Parent Name' },
                  { key: 'phone', label: lang === 'ur' ? 'فون' : 'Phone' },
                  { key: 'children', label: lang === 'ur' ? 'بچے' : 'Children', render: (r) => r.children.join(', ') },
                  {
                    key: 'feeStatus',
                    label: lang === 'ur' ? 'فیس اسٹیٹس' : 'Fee Status',
                    render: (r) => <Badge tone={r.feeStatus === 'Paid' ? 'green' : r.feeStatus === 'Overdue' ? 'red' : 'amber'}>{r.feeStatus}</Badge>,
                  },
                ]}
                rows={parents}
              />
            </Card>
          )}

          {activeTab === 'fees' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'فیس لیجر خلاصہ' : 'Fee Collection Quick View'}</h3>
                <Link href="/accountant" className="btn btn-sm">
                  {lang === 'ur' ? 'اکاؤنٹنٹ پورٹل کھولیں' : 'Open Accountant Portal'}
                </Link>
              </div>
              <Table
                columns={[
                  { key: 'id', label: 'Invoice' },
                  { key: 'studentName', label: 'Student' },
                  { key: 'className', label: 'Class' },
                  { key: 'amount', label: 'Amount', numeric: true, render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span> },
                  { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{r.status}</Badge> },
                  {
                    key: 'act',
                    label: 'Quick Action',
                    render: (r) =>
                      r.status === 'Paid' ? (
                        <Badge tone="neutral">Settled</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await recordFeePayment(r.id, 'Admin Desk');
                              showToast(`Marked ${r.invoiceNo || r.id} Paid`);
                            } catch {
                              showToast('Could not mark the invoice paid');
                            }
                          }}
                        >
                          Mark Paid
                        </Button>
                      ),
                  },
                ]}
                rows={fees}
              />
            </Card>
          )}

          {activeTab === 'attendance' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'سیکشن کے لحاظ سے حاضری' : 'Section Attendance Health'}</h3>
                <Link href="/teacher/attendance" className="btn btn-sm">
                  {lang === 'ur' ? 'روزانہ حاضری رجسٹر' : 'Mark Daily Attendance'}
                </Link>
              </div>
              <div className="list-stack">
                <ProgressBar value={95} label="Primary Section (Play Group – Class 4)" />
                <ProgressBar value={91} label="Middle Section (Class 5 – Class 8)" />
                <ProgressBar value={94} label="Secondary Section (Class 9 – Class 10)" />
              </div>
            </Card>
          )}

          {activeTab === 'exams' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'امتحانی شیڈول 2026' : 'Term Examination Schedule'}</h3>
                <Link href="/quiz" className="btn btn-sm">
                  {lang === 'ur' ? 'آن لائن کوئز دیکھیں' : 'Open Quiz Module'}
                </Link>
              </div>
              <Table
                columns={[
                  { key: 'date', label: 'Date' },
                  { key: 'day', label: 'Day', render: (r) => tr(r.day) },
                  { key: 'subject', label: 'Subject', render: (r) => tr(r.subject) },
                  { key: 'time', label: 'Timing' },
                  { key: 'room', label: 'Room' },
                ]}
                rows={EXAM_SCHEDULE_SECONDARY}
              />
            </Card>
          )}

          {activeTab === 'reports' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'تمام 6 کرداروں کے اختیارات (Permissions Matrix)' : 'Role Permissions & Portal Access Matrix'}
              </h3>
              <Table
                keyField="role"
                columns={[
                  { key: 'role', label: 'Role' },
                  { key: 'students', label: 'Students' },
                  { key: 'fees', label: 'Fees' },
                  { key: 'attendance', label: 'Attendance' },
                  { key: 'exams', label: 'Exams' },
                  { key: 'settings', label: 'Settings' },
                ]}
                rows={ROLE_PERMISSIONS}
              />
            </Card>
          )}

          {activeTab === 'admissions' && <AdmissionWorkflow />}

          {activeTab === 'settings' && (
            <Card>
              <h3 style={{ marginBottom: 8 }}>{lang === 'ur' ? 'سسٹم ترتیبات' : 'System & Academic Session Settings'}</h3>
              <p style={{ marginBottom: 16 }}>
                {lang === 'ur'
                  ? 'موجودہ تعلیمی سال: 2026–2027 • لاہور کیمپس • دو لسانی پورٹل فعال'
                  : 'Active Academic Session: 2026–2027 • Campus: Lahore • Bilingual English/Urdu RTL enabled.'}
              </p>
              <div className="actions-row">
                <Link href="/profile" className="btn btn-sm">
                  {lang === 'ur' ? 'پروفائل و زبان ترتیبات' : 'Open Profile & Language Settings'}
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => showToast(lang === 'ur' ? 'ترتیبات محفوظ کر لی گئیں' : 'Campus policy preferences saved')}
                >
                  {lang === 'ur' ? 'محفوظ کریں' : 'Save System Policy'}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        title={
          editingStudent
            ? lang === 'ur' ? 'طالب علم میں ترمیم' : 'Edit Student Record'
            : lang === 'ur' ? 'نیا طالب علم داخل کریں' : 'Enroll New Student'
        }
      >
        <form onSubmit={saveStudent}>
          <FormField label={lang === 'ur' ? 'طالب علم کا نام' : 'Full Name'} htmlFor="st-name" required>
            <Input
              id="st-name"
              value={stuForm.name}
              onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })}
            />
          </FormField>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'سیکشن' : 'Section'} htmlFor="st-sec">
              <Select
                id="st-sec"
                value={stuForm.section}
                onChange={(e) => setStuForm({ ...stuForm, section: e.target.value })}
              >
                <option value="Primary">Primary (PG – Class 4)</option>
                <option value="Middle">Middle (Class 5 – 8)</option>
                <option value="Secondary">Secondary (Class 9 – 10)</option>
              </Select>
            </FormField>
            <FormField label={lang === 'ur' ? 'جماعت' : 'Class'} htmlFor="st-cls">
              <Input
                id="st-cls"
                value={stuForm.className}
                onChange={(e) => setStuForm({ ...stuForm, className: e.target.value })}
              />
            </FormField>
          </div>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'والدین کا نام' : 'Parent Name'} htmlFor="st-par">
              <Input
                id="st-par"
                value={stuForm.parent}
                onChange={(e) => setStuForm({ ...stuForm, parent: e.target.value })}
              />
            </FormField>
            <FormField label={lang === 'ur' ? 'فون' : 'Phone'} htmlFor="st-ph">
              <Input
                id="st-ph"
                value={stuForm.phone}
                onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })}
              />
            </FormField>
          </div>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setStudentModalOpen(false)}>
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit">{lang === 'ur' ? 'محفوظ کریں' : 'Save Student'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
        title={lang === 'ur' ? 'نیا استاد شامل کریں' : 'Add Faculty Member'}
      >
        <form onSubmit={saveTeacher}>
          <FormField label={lang === 'ur' ? 'نام' : 'Full Name'} htmlFor="tc-name" required>
            <Input
              id="tc-name"
              value={tchForm.name}
              onChange={(e) => setTchForm({ ...tchForm, name: e.target.value })}
            />
          </FormField>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'مضمون' : 'Subject'} htmlFor="tc-sub">
              <Input
                id="tc-sub"
                value={tchForm.subject}
                onChange={(e) => setTchForm({ ...tchForm, subject: e.target.value })}
              />
            </FormField>
            <FormField label={lang === 'ur' ? 'جماعتیں' : 'Classes'} htmlFor="tc-cls">
              <Input
                id="tc-cls"
                value={tchForm.classes}
                onChange={(e) => setTchForm({ ...tchForm, classes: e.target.value })}
              />
            </FormField>
          </div>
          <FormField label={lang === 'ur' ? 'ای میل' : 'Email'} htmlFor="tc-em">
            <Input
              id="tc-em"
              type="email"
              value={tchForm.email}
              onChange={(e) => setTchForm({ ...tchForm, email: e.target.value })}
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setTeacherModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Teacher</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={lang === 'ur' ? 'طالب علم حذف کریں؟' : 'Remove Student Record?'}
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.id})?`
            : ''
        }
        confirmLabel={lang === 'ur' ? 'حذف کریں' : 'Delete'}
        cancelLabel={lang === 'ur' ? 'منسوخ' : 'Cancel'}
        danger
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await deleteStudent(deleteTarget.id);
            showToast(`Removed ${deleteTarget.name}`);
            setDeleteTarget(null);
          } catch {
            showToast('Could not remove the student');
          }
        }}
      />
    </div>
  );
}
