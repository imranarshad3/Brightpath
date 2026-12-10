'use client';
import { useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import NoticesCard from '../../components/NoticesCard';
import { EXAM_SCHEDULE_SECONDARY } from '../../lib/schoolData';
import {
  Badge,
  BarChart,
  Button,
  Card,
  FormField,
  Input,
  Modal,
  ProgressBar,
  Select,
  Table,
  Textarea,
} from '../../components/ui';

const SECTION_ATTENDANCE = [
  { label: 'PG–4', primary: 95, secondary: 5 },
  { label: 'Class 5–6', primary: 91, secondary: 9 },
  { label: 'Class 7–8', primary: 93, secondary: 7 },
  { label: 'Class 9', primary: 92, secondary: 8 },
  { label: 'Class 10', primary: 96, secondary: 4 },
];

export default function PrincipalClient() {
  const { lang, tr, students, teachers, results, notices, addNotice, showToast } = useApp();
  const [tab, setTab] = useState('overview');
  const [noticeModal, setNoticeModal] = useState(false);
  const [form, setForm] = useState({ titleEn: '', titleUr: '', bodyEn: '', category: 'Events', audience: 'All' });

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'پرنسپل جائزہ' : 'Principal Overview' },
    { key: 'attendance', icon: 'checkCircle', label: lang === 'ur' ? 'حاضری نگرانی' : 'Attendance Monitor' },
    { key: 'academics', icon: 'chart', label: lang === 'ur' ? 'تعلیمی کارکردگی' : 'Academic Results' },
    { key: 'teachers', icon: 'gradCap', label: lang === 'ur' ? 'اساتذہ نگرانی' : 'Faculty Supervision' },
    { key: 'notices', icon: 'bell', label: lang === 'ur' ? 'اعلانات شائع کریں' : 'Publish Notices' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const stats = useMemo(() => {
    const honorCount = students.filter((s) => s.avgMarks >= 90).length;
    const avgAtt = students.length
      ? Math.round(students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length)
      : 92;
    const avgScore = results.length
      ? Math.round(results.reduce((sum, r) => sum + r.marks, 0) / results.length)
      : 91;
    return { honorCount, avgAtt, avgScore };
  }, [students, results]);

  const publishNotice = (e) => {
    e.preventDefault();
    if (!form.titleEn.trim() || !form.bodyEn.trim()) {
      showToast(lang === 'ur' ? 'عنوان اور تفصیل درج کریں' : 'Please enter notice title and details');
      return;
    }
    addNotice(form);
    setNoticeModal(false);
    setForm({ titleEn: '', titleUr: '', bodyEn: '', category: 'Events', audience: 'All' });
    showToast(lang === 'ur' ? 'نیا سرکاری اعلان شائع ہو گیا!' : 'School notice published across all portals!');
  };

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who="Dr. Humaira Aziz"
      roleLabel={lang === 'ur' ? 'پرنسپل' : 'School Principal'}
      avatarTone="blue"
    >
      <div className="dash-header">
        <div>
          <h1>{lang === 'ur' ? 'پرنسپل پورٹل' : 'Principal Executive Portal'}</h1>
          <p>
            {lang === 'ur'
              ? 'تعلیمی معیار، سیکشن حاضری، اساتذہ کی نگرانی اور اسکول اعلانات'
              : 'Academic supervision across Play Group to Class 10, attendance monitoring, and notice publishing.'}
          </p>
        </div>
        <Button size="sm" onClick={() => setNoticeModal(true)}>
          <Icon name="plus" size={16} />
          {lang === 'ur' ? 'نیا اعلان شائع کریں' : 'Publish Notice'}
        </Button>
      </div>

      <div className="stat-row">
        <StatCard
          label={lang === 'ur' ? 'مجموعی حاضری' : 'Campus Attendance'}
          value={`${stats.avgAtt}%`}
          delta="All sections healthy"
          icon="checkCircle"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'تعلیمی اوسط' : 'Academic Term Avg'}
          value={`${stats.avgScore}%`}
          delta="Grade A+ Target"
          icon="chart"
          tile="tile-purple"
        />
        <StatCard
          label={lang === 'ur' ? 'آنر رول طلبہ' : 'Honor Roll Students'}
          value={stats.honorCount}
          delta="Scored 90%+"
          icon="award"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'فعال اعلانات' : 'Active Notices'}
          value={notices.length}
          delta="Broadcast live"
          icon="bell"
          tile="tile-blue"
        />
      </div>

      {tab === 'overview' && (
        <div className="split-2">
          <Card>
            <h3 style={{ marginBottom: 14 }}>
              {lang === 'ur' ? 'سیکشن کے لحاظ سے حاضری موازنہ' : 'Attendance by Academic Level'}
            </h3>
            <BarChart
              data={SECTION_ATTENDANCE}
              primaryLabel={lang === 'ur' ? 'حاضری %' : 'Present %'}
              secondaryLabel={lang === 'ur' ? 'غیر حاضر %' : 'Absent %'}
            />
          </Card>

          <Card>
            <h3 style={{ marginBottom: 14 }}>
              {lang === 'ur' ? 'سیکشن کارکردگی' : 'Section Academic Benchmark'}
            </h3>
            <div className="list-stack">
              <ProgressBar value={92} label={lang === 'ur' ? 'پرائمری (پلے گروپ – 4)' : 'Primary Section (PG – Class 4)'} />
              <ProgressBar value={88} label={lang === 'ur' ? 'مڈل (جماعت 5 – 8)' : 'Middle Section (Class 5 – 8)'} />
              <ProgressBar value={91} label={lang === 'ur' ? 'سیکنڈری (جماعت 9 – 10)' : 'Secondary Section (Class 9 – 10)'} />
            </div>
          </Card>

          <NoticesCard />

          <Card>
            <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'آنے والے امتحانات' : 'Upcoming Exams'}</h3>
            <div className="list-stack">
              {EXAM_SCHEDULE_SECONDARY.map((e) => (
                <div key={e.date} className="row-item">
                  <div>
                    <strong>{tr(e.subject)}</strong>
                    <small>{tr(e.day)} • {e.time}</small>
                  </div>
                  <Badge tone="blue">{e.date}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'attendance' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'طلبہ حاضری جائزہ' : 'Student Attendance Monitoring'}
          </h3>
          <Table
            columns={[
              { key: 'name', label: lang === 'ur' ? 'طالب علم' : 'Student' },
              { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section' },
              { key: 'attendancePct', label: 'Attendance', numeric: true, render: (r) => <strong className="num">{r.attendancePct}%</strong> },
              {
                key: 'status',
                label: 'Standing',
                render: (r) => (
                  <Badge tone={r.attendancePct >= 92 ? 'green' : r.attendancePct >= 85 ? 'amber' : 'red'}>
                    {r.attendancePct >= 92 ? 'Excellent' : r.attendancePct >= 85 ? 'Watchlist' : 'Action Required'}
                  </Badge>
                ),
              },
            ]}
            rows={students}
          />
        </Card>
      )}

      {tab === 'academics' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'مضمون وار تعلیمی نتائج' : 'Cross-Section Exam Results'}
          </h3>
          <Table
            columns={[
              { key: 'studentName', label: 'Student' },
              { key: 'className', label: 'Class' },
              { key: 'section', label: 'Section' },
              { key: 'subject', label: 'Subject' },
              { key: 'marks', label: 'Score', numeric: true, render: (r) => <span className="num">{r.marks}/{r.total}</span> },
              { key: 'grade', label: 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
            ]}
            rows={results}
          />
        </Card>
      )}

      {tab === 'teachers' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'اساتذہ کارکردگی اور تفویض' : 'Faculty Supervision Roster'}</h3>
          <Table
            columns={[
              { key: 'name', label: 'Teacher' },
              { key: 'subject', label: 'Subject' },
              { key: 'classes', label: 'Classes Assigned' },
              { key: 'email', label: 'Email' },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Active' ? 'green' : 'amber'}>{r.status}</Badge> },
            ]}
            rows={teachers}
          />
        </Card>
      )}

      {tab === 'notices' && (
        <Card>
          <div className="card-head">
            <h3>{lang === 'ur' ? 'شائع شدہ اسکول اعلانات' : 'Published School Notices'}</h3>
            <Button size="sm" onClick={() => setNoticeModal(true)}>
              <Icon name="plus" size={15} /> {lang === 'ur' ? 'نیا اعلان' : 'Create Notice'}
            </Button>
          </div>
          <div className="list-stack">
            {notices.map((n) => (
              <div key={n.id} className="row-item">
                <div>
                  <strong>{tr(n.title)}</strong>
                  <small>{tr(n.body)}</small>
                  <small style={{ display: 'block', marginTop: 4 }}>
                    {n.date} • Audience: {n.audience}
                  </small>
                </div>
                <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal
        open={noticeModal}
        onClose={() => setNoticeModal(false)}
        title={lang === 'ur' ? 'نیا سرکاری اعلان شائع کریں' : 'Publish Official Notice'}
      >
        <form onSubmit={publishNotice}>
          <FormField label="Notice Title (English)" htmlFor="pn-title" required>
            <Input
              id="pn-title"
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              placeholder="e.g., Sports Day & PTM Schedule"
            />
          </FormField>
          <FormField label="Notice Title (Urdu — optional)" htmlFor="pn-ur">
            <Input
              id="pn-ur"
              value={form.titleUr}
              onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
              placeholder="اسپورٹس ڈے اور والدین ملاقات کا شیڈول"
            />
          </FormField>
          <div className="grid grid-2">
            <FormField label="Category" htmlFor="pn-cat">
              <Select
                id="pn-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Events">Events</option>
                <option value="Exams">Exams</option>
                <option value="Holidays">Holidays</option>
                <option value="Fees">Fees</option>
              </Select>
            </FormField>
            <FormField label="Target Audience" htmlFor="pn-aud">
              <Select
                id="pn-aud"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
              >
                <option value="All">All (Campus-Wide)</option>
                <option value="Parents">Parents</option>
                <option value="Students">Students</option>
                <option value="Teachers">Teachers</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Announcement Details" htmlFor="pn-body" required>
            <Textarea
              id="pn-body"
              rows={3}
              value={form.bodyEn}
              onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
              placeholder="Write clear instructions for students and parents..."
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setNoticeModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Notice</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
