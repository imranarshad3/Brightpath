'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import DashboardLayout from '../../components/DashboardLayout';
import AdmissionWorkflow from '../../components/AdmissionWorkflow';
import ExamSchedulePanel from '../../components/ExamSchedulePanel';
import AnalyticsPanel from '../../components/AnalyticsPanel';
import BulkCsvPanel from '../../components/BulkCsvPanel';
import AuditLogPanel from '../../components/AuditLogPanel';
import DeliveryPanel from '../../components/DeliveryPanel';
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
import { ROLE_PERMISSIONS } from '@/lib/schoolData';
import { useProfile } from '../../lib/useProfile';
import { formatDate, formatMoney, statusLabel, sectionLabel, sectionShortLabel, formatToday } from '@/lib/format';

const EMPTY = [];

const PERMISSION_UR = {
  'Admin / Owner': 'ایڈمن / مالک',
  Principal: 'پرنسپل',
  Accountant: 'اکاؤنٹنٹ',
  Teacher: 'استاد',
  Student: 'طالب علم',
  Parent: 'والدین',
  'Full CRUD': 'مکمل رسائی',
  'Full Access': 'مکمل رسائی',
  'View & Override': 'دیکھیں و تبدیلی',
  'Publish & Edit': 'شائع و ترمیم',
  'Full System': 'مکمل سسٹم',
  'Monitor & Review': 'نگرانی و جائزہ',
  'Reports Only': 'صرف رپورٹس',
  'Monitor All': 'تمام کی نگرانی',
  'Approve & Publish': 'منظوری و اشاعت',
  'Notices & Policy': 'اعلانات و پالیسی',
  'Fee View Only': 'صرف فیس منظر',
  'Collect & Receipts': 'وصولی و رسیدیں',
  'No Access': 'رسائی نہیں',
  'Fee Structure': 'فیس اسٹرکچر',
  'Assigned Classes': 'تفویض شدہ جماعتیں',
  'Mark & Update': 'حاضری و اپ ڈیٹ',
  'Enter Marks': 'نمبر درج کریں',
  'Profile Only': 'صرف پروفائل',
  'Self Profile': 'اپنی پروفائل',
  'View Challan': 'چالان دیکھیں',
  'View Self': 'اپنا ریکارڈ',
  'Take Quizzes / View Results': 'کوئز / نتائج',
  'Profile & Lang': 'پروفائل و زبان',
  'Linked Children': 'منسلک بچے',
  'Pay & Receipts': 'ادائیگی و رسیدیں',
  'View Children': 'بچوں کا ریکارڈ',
  'View Children Results': 'بچوں کے نتائج',
  'Profile & Alerts': 'پروفائل و اطلاعات',
};
const localizePermission = (value, lang) => (lang === 'ur' ? PERMISSION_UR[value] || value : value);


export default function AdminClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const { profile } = useProfile(initialProfile);
  const students = data?.students || EMPTY;
  const teachers = data?.teachers || EMPTY;
  const parents = data?.parents || EMPTY;
  const [settledFees, setSettledFees] = useState({});
  const fees = (data?.fees || EMPTY).map((fee) => settledFees[fee.id] || fee);
  const notices = data?.notices || EMPTY;

  async function callApi(url, method, body, { refresh = true } = {}) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`${method} ${url} failed`);
    if (refresh) router.refresh();
    return res;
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

  async function recordFeePayment(invoice, paymentMethod) {
    const response = await callApi('/api/fees/pay', 'POST', {
      invoiceId: invoice.id,
      paymentMethod,
    }, { refresh: false });
    const { fee } = await response.json();
    setSettledFees((current) => ({
      ...current,
      [invoice.id]: { ...invoice, status: fee.status, paidAmount: Number(fee.amount) },
    }));
  }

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
  const attendanceStudents = students.filter((st) => st.attendancePct != null);
  const avgAttendance = attendanceStudents.length
    ? Math.round(attendanceStudents.reduce((s, st) => s + st.attendancePct, 0) / attendanceStudents.length)
    : null;

  const sectionAttendance = useMemo(() => {
    return ['Primary', 'Middle', 'Secondary'].map((section) => {
      const roster = students.filter((st) => st.section === section);
      const withRecords = roster.filter((st) => st.attendancePct != null);
      return {
        section,
        count: roster.length,
        pct: withRecords.length
          ? Math.round(withRecords.reduce((sum, st) => sum + st.attendancePct, 0) / withRecords.length)
          : null,
      };
    });
  }, [students]);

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
    { key: 'id', label: lang === 'ur' ? 'آئی ڈی' : 'ID' },
    { key: 'name', label: lang === 'ur' ? 'نام' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    {
      key: 'section',
      label: lang === 'ur' ? 'سیکشن' : 'Section',
      render: (r) => (
        <Badge tone={r.section === 'Primary' ? 'purple' : r.section === 'Middle' ? 'blue' : 'green'}>
          {sectionShortLabel(r.section, lang)}
        </Badge>
      ),
    },
    { key: 'attendancePct', label: lang === 'ur' ? 'حاضری' : 'Attendance', numeric: true, render: (r) => <span className="num">{r.attendancePct == null ? '—' : `${r.attendancePct}%`}</span> },
    {
      key: 'feeStatus',
      label: lang === 'ur' ? 'فیس' : 'Fee Status',
      render: (r) => (
        <Badge tone={r.feeStatus === 'Paid' ? 'green' : r.feeStatus === 'Overdue' ? 'red' : 'amber'}>
          {statusLabel(r.feeStatus, lang)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: lang === 'ur' ? 'عمل' : 'Actions',
      render: (r) => (
        <div className="actions-row">
          <Button variant="ghost" size="sm" onClick={() => openEditStudent(r)} aria-label={lang === 'ur' ? `${r.name} میں ترمیم کریں` : `Edit ${r.name}`}>
            <Icon name="edit" size={14} />
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(r)} aria-label={lang === 'ur' ? `${r.name} حذف کریں` : `Delete ${r.name}`}>
            <Icon name="trash" size={14} />
          </Button>
        </div>
      ),
    },
  ];

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'ڈیش بورڈ' : 'Dashboard' },
    { key: 'students', icon: 'users', label: lang === 'ur' ? 'طلبہ' : 'Students' },
    { key: 'teachers', icon: 'gradCap', label: lang === 'ur' ? 'اساتذہ' : 'Teachers' },
    { key: 'parents', icon: 'user', label: lang === 'ur' ? 'والدین' : 'Parents' },
    { key: 'admissions', icon: 'fileText', label: lang === 'ur' ? 'داخلے' : 'Admissions' },
    { key: 'fees', icon: 'wallet', externalHref: '/fees', label: lang === 'ur' ? 'فیس' : 'Fees' },
    { key: 'attendance', icon: 'checkCircle', externalHref: '/teacher/attendance', label: lang === 'ur' ? 'حاضری' : 'Attendance' },
    { key: 'exams', icon: 'clipboard', label: lang === 'ur' ? 'امتحانات' : 'Exams' },
    { key: 'analytics', icon: 'chart', label: lang === 'ur' ? 'تجزیات' : 'Analytics' },
    { key: 'bulk', icon: 'fileText', label: lang === 'ur' ? 'بلک CSV' : 'Bulk CSV' },
    { key: 'audit', icon: 'shield', label: lang === 'ur' ? 'آڈٹ لاگ' : 'Audit Log' },
    { key: 'delivery', icon: 'mail', label: lang === 'ur' ? 'اطلاعات ترسیل' : 'Deliveries' },
    { key: 'reports', icon: 'chart', externalHref: '/results', label: lang === 'ur' ? 'رپورٹس' : 'Reports' },
    { key: 'timetable', icon: 'clock', externalHref: '/timetable', label: lang === 'ur' ? 'ٹائم ٹیبل' : 'Timetable' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={activeTab}
      onSelect={setActiveTab}
      profile={profile}
      who={profile?.full_name || (lang === 'ur' ? 'ایڈمن' : 'Admin')}
    >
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
                {formatToday(lang)}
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
            <StatCard label={lang === 'ur' ? 'اوسط حاضری' : 'Average Attendance'} value={avgAttendance == null ? '—' : `${avgAttendance}%`} icon="checkCircle" tile="tile-green" />
            <StatCard label={lang === 'ur' ? 'فیس وصولی' : 'Fee Collection'} value={formatMoney(collectedFees, lang)} icon="wallet" tile="tile-amber" />
            <StatCard label={lang === 'ur' ? 'فیس نادہندگان' : 'Fee Defaulters'} value={pendingFees.length} icon="alertTriangle" tile="tile-red" />
          </div>

          {activeTab === 'overview' && (
            <>
              <div className="split-2">
                <Card className="chart-card">
                  <h3 style={{ marginBottom: 12 }}>{lang === 'ur' ? 'ہفتہ وار حاضری' : 'Weekly Attendance'}</h3>
                  {data?.weeklyAttendance?.length ? (
                    <BarChart
                      data={data.weeklyAttendance}
                      lang={lang}
                      primaryLabel={lang === 'ur' ? 'حاضر' : 'Present'}
                      secondaryLabel={lang === 'ur' ? 'غیر حاضر' : 'Absent'}
                    />
                  ) : (
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {lang === 'ur' ? 'حالیہ حاضری کا ڈیٹا دستیاب نہیں۔' : 'No attendance records have been logged in the last week.'}
                    </p>
                  )}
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
                          <small>{formatDate(n.publishedAt || n.date, lang)} • {tr(n.categoryLabel)}</small>
                        </div>
                        <Badge tone="purple">{lang === 'ur' && n.audience === 'All' ? 'تمام' : n.audience}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
                <Card>
                  <h3>{lang === 'ur' ? 'کیمپس کا خلاصہ' : 'Campus Snapshot'}</h3>
                  <p style={{ color: 'var(--muted)', marginTop: 8 }}>
                    {lang === 'ur'
                      ? `${students.length} طلبہ، ${teachers.length} اساتذہ اور ${parents.length} منسلک والدین درج ہیں۔ ${pendingFees.length} فیس چالان ابھی واجب الادا ہیں۔`
                      : `${students.length} students, ${teachers.length} teachers and ${parents.length} linked parents are on record. ${pendingFees.length} fee invoices are still unpaid.`}
                  </p>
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
                    { value: 'Primary', label: sectionLabel('primary', lang) },
                    { value: 'Middle', label: sectionLabel('middle', lang) },
                    { value: 'Secondary', label: sectionLabel('secondary', lang) },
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
                  { key: 'id', label: lang === 'ur' ? 'آئی ڈی' : 'ID' },
                  { key: 'name', label: lang === 'ur' ? 'نام' : 'Name' },
                  { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
                  { key: 'classes', label: lang === 'ur' ? 'جماعتیں' : 'Classes' },
                  {
                    key: 'status',
                    label: lang === 'ur' ? 'حالت' : 'Status',
                    render: (r) => <Badge tone={r.status === 'Active' ? 'green' : 'amber'}>{statusLabel(r.status, lang)}</Badge>,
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
                  { key: 'id', label: lang === 'ur' ? 'آئی ڈی' : 'ID' },
                  { key: 'name', label: lang === 'ur' ? 'والدین' : 'Parent Name' },
                  { key: 'phone', label: lang === 'ur' ? 'فون' : 'Phone' },
                  { key: 'children', label: lang === 'ur' ? 'بچے' : 'Children', render: (r) => r.children.join(', ') },
                  {
                    key: 'feeStatus',
                    label: lang === 'ur' ? 'فیس اسٹیٹس' : 'Fee Status',
                    render: (r) => <Badge tone={r.feeStatus === 'Paid' ? 'green' : r.feeStatus === 'Overdue' ? 'red' : 'amber'}>{statusLabel(r.feeStatus, lang)}</Badge>,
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
                  { key: 'id', label: lang === 'ur' ? 'انوائس' : 'Invoice', render: (r) => r.invoiceNo || r.id },
                  { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
                  { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
                  { key: 'amount', label: lang === 'ur' ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">{formatMoney(r.amount, lang)}</span> },
                  { key: 'status', label: lang === 'ur' ? 'حالت' : 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{statusLabel(r.status, lang)}</Badge> },
                  {
                    key: 'act',
                    label: lang === 'ur' ? 'فوری عمل' : 'Quick Action',
                    render: (r) =>
                      r.status === 'Paid' ? (
                        <Badge tone="neutral">{lang === 'ur' ? 'ادا شدہ' : 'Settled'}</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await recordFeePayment(r, 'Admin Desk');
                              showToast(lang === 'ur' ? `${r.invoiceNo || r.id} ادا شدہ نشان زد ہو گیا` : `Marked ${r.invoiceNo || r.id} Paid`);
                            } catch {
                              showToast(lang === 'ur' ? 'انوائس ادا شدہ نشان زد نہیں ہو سکا' : 'Could not mark the invoice paid');
                            }
                          }}
                        >
                          {lang === 'ur' ? 'ادا شدہ نشان زد کریں' : 'Mark Paid'}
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
                {sectionAttendance.every((s) => s.count === 0) ? (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی طالب علم درج نہیں۔' : 'No students are enrolled yet.'}
                  </p>
                ) : (
                  sectionAttendance.map((s) => (
                    <div key={s.section} className="row-item" style={{ alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        {s.pct == null ? (
                          <p style={{ color: 'var(--muted)', margin: 0 }}>
                            {sectionLabel(s.section, lang)} — {lang === 'ur' ? 'حاضری کا ریکارڈ نہیں' : 'no attendance records yet'}
                            {' '}({s.count} {lang === 'ur' ? 'طلبہ' : 'students'})
                          </p>
                        ) : (
                          <ProgressBar
                            value={s.pct}
                            label={`${sectionLabel(s.section, lang)} (${s.count} ${lang === 'ur' ? 'طلبہ' : 'students'})`}
                          />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {activeTab === 'exams' && (
            <div className="list-stack" style={{ gap: 20 }}>
              <ExamSchedulePanel initialExams={data?.exams || []} canManage />
              <Card>
                <div className="card-head">
                  <div>
                    <h3>{lang === 'ur' ? 'آن لائن کوئز' : 'Online Quizzes'}</h3>
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {lang === 'ur' ? 'طلبہ کے لیے کوئز ماڈیول کھولیں۔' : 'Open the student quiz module.'}
                    </p>
                  </div>
                  <Link href="/quiz" className="btn btn-sm">
                    {lang === 'ur' ? 'آن لائن کوئز دیکھیں' : 'Open Quiz Module'}
                  </Link>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'analytics' && <AnalyticsPanel initialAnalytics={data?.analytics || null} />}

          {activeTab === 'bulk' && (
            <BulkCsvPanel types={['students', 'staff', 'fees', 'attendance', 'results']} />
          )}

          {activeTab === 'audit' && <AuditLogPanel initialLogs={data?.auditLogs || []} />}

          {activeTab === 'delivery' && <DeliveryPanel initialDeliveries={data?.deliveries || []} />}

          {activeTab === 'reports' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'تمام 6 کرداروں کے اختیارات (Permissions Matrix)' : 'Role Permissions & Portal Access Matrix'}
              </h3>
              <Table
                keyField="role"
                columns={[
                  { key: 'role', label: lang === 'ur' ? 'کردار' : 'Role' },
                  { key: 'students', label: lang === 'ur' ? 'طلبہ' : 'Students' },
                  { key: 'fees', label: lang === 'ur' ? 'فیس' : 'Fees' },
                  { key: 'attendance', label: lang === 'ur' ? 'حاضری' : 'Attendance' },
                  { key: 'exams', label: lang === 'ur' ? 'امتحانات' : 'Exams' },
                  { key: 'settings', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
                ]}
                rows={ROLE_PERMISSIONS.map((r) => ({
                  ...r,
                  role: localizePermission(r.role, lang),
                  students: localizePermission(r.students, lang),
                  fees: localizePermission(r.fees, lang),
                  attendance: localizePermission(r.attendance, lang),
                  exams: localizePermission(r.exams, lang),
                  settings: localizePermission(r.settings, lang),
                }))}
              />
            </Card>
          )}

          {activeTab === 'admissions' && <AdmissionWorkflow />}

          {activeTab === 'settings' && (
            <Card>
              <h3 style={{ marginBottom: 8 }}>{lang === 'ur' ? 'اکاؤنٹ اور پورٹل ترتیبات' : 'Account & Portal Settings'}</h3>
              <p style={{ marginBottom: 16 }}>
                {lang === 'ur'
                  ? 'پورٹل کا ڈیٹا اسکول کے ڈیٹا بیس سے براہِ راست آتا ہے۔ اپنا نام، فون اور زبان پروفائل سے تبدیل کریں۔'
                  : 'Portal data is loaded directly from the school database. Update your name, phone and language from your profile.'}
              </p>
              <div className="actions-row">
                <Link href="/profile" className="btn btn-sm">
                  {lang === 'ur' ? 'پروفائل و زبان ترتیبات' : 'Open Profile & Language Settings'}
                </Link>
              </div>
            </Card>
          )}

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
                <option value="Primary">{sectionLabel('primary', lang)}</option>
                <option value="Middle">{sectionLabel('middle', lang)}</option>
                <option value="Secondary">{sectionLabel('secondary', lang)}</option>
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
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit">{lang === 'ur' ? 'استاد شامل کریں' : 'Add Teacher'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={lang === 'ur' ? 'طالب علم حذف کریں؟' : 'Remove Student Record?'}
        message={
          deleteTarget
            ? (lang === 'ur'
              ? `کیا آپ واقعی ${deleteTarget.name} (${deleteTarget.id}) کا ریکارڈ حذف کرنا چاہتے ہیں؟`
              : `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.id})?`)
            : ''
        }
        confirmLabel={lang === 'ur' ? 'حذف کریں' : 'Delete'}
        cancelLabel={lang === 'ur' ? 'منسوخ' : 'Cancel'}
        danger
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await deleteStudent(deleteTarget.id);
            showToast(lang === 'ur' ? `${deleteTarget.name} کا ریکارڈ حذف ہو گیا` : `Removed ${deleteTarget.name}`);
            setDeleteTarget(null);
          } catch {
            showToast(lang === 'ur' ? 'طالب علم کا ریکارڈ حذف نہیں ہو سکا' : 'Could not remove the student');
          }
        }}
      />
    </DashboardLayout>
  );
}
