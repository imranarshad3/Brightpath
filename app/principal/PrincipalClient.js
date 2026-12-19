'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import NoticesCard from '../../components/NoticesCard';
import ExamSchedulePanel from '../../components/ExamSchedulePanel';
import AnalyticsPanel from '../../components/AnalyticsPanel';
import AuditLogPanel from '../../components/AuditLogPanel';
import DeliveryPanel from '../../components/DeliveryPanel';
import BulkCsvPanel from '../../components/BulkCsvPanel';
import { useProfile } from '../../lib/useProfile';
import { formatDate, sectionLabel, sectionShortLabel, statusLabel } from '@/lib/format';

const EMPTY = [];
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

export default function PrincipalClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const { profile } = useProfile(initialProfile);
  const students = data?.students || EMPTY;
  const teachers = data?.teachers || EMPTY;
  const results = data?.results || EMPTY;
  const notices = data?.notices || EMPTY;
  const sectionStats = data?.sectionStats || EMPTY;

  const sectionChart = sectionStats
    .filter((s) => s.attendance != null)
    .map((s) => ({
      label: s.section === 'Primary'
        ? (lang === 'ur' ? 'پلے گروپ–4' : 'PG–4')
        : s.section === 'Middle'
          ? (lang === 'ur' ? 'جماعت 5–8' : 'Class 5–8')
          : (lang === 'ur' ? 'جماعت 9–10' : 'Class 9–10'),
      primary: s.attendance,
      secondary: 100 - s.attendance,
    }));

  async function addNotice(form) {
    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.titleEn,
        titleUr: form.titleUr,
        body: form.bodyEn,
        category: form.category || 'General',
      }),
    });
    if (!res.ok) throw new Error('publish failed');
    router.refresh();
  }
  const [tab, setTab] = useState('overview');
  const [noticeModal, setNoticeModal] = useState(false);
  const [form, setForm] = useState({ titleEn: '', titleUr: '', bodyEn: '', category: 'Events', audience: 'All' });

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'پرنسپل جائزہ' : 'Principal Overview' },
    { key: 'attendance', icon: 'checkCircle', label: lang === 'ur' ? 'حاضری نگرانی' : 'Attendance Monitor' },
    { key: 'academics', icon: 'chart', label: lang === 'ur' ? 'تعلیمی کارکردگی' : 'Academic Results' },
    { key: 'teachers', icon: 'gradCap', label: lang === 'ur' ? 'اساتذہ نگرانی' : 'Faculty Supervision' },
    { key: 'exams', icon: 'clipboard', label: lang === 'ur' ? 'امتحانی ڈیٹ شیٹ' : 'Exam Datesheet' },
    { key: 'analytics', icon: 'chart', label: lang === 'ur' ? 'تجزیات' : 'Analytics' },
    { key: 'bulk', icon: 'fileText', label: lang === 'ur' ? 'بلک CSV' : 'Bulk CSV' },
    { key: 'notices', icon: 'bell', label: lang === 'ur' ? 'اعلانات شائع کریں' : 'Publish Notices' },
    { key: 'audit', icon: 'shield', label: lang === 'ur' ? 'آڈٹ لاگ' : 'Audit Log' },
    { key: 'deliveries', icon: 'mail', label: lang === 'ur' ? 'اطلاعات ترسیل' : 'Deliveries' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const stats = useMemo(() => {
    const honorCount = students.filter((s) => s.avgMarks >= 90).length;
    const withAttendance = students.filter((s) => s.attendancePct != null);
    const avgAtt = withAttendance.length
      ? Math.round(withAttendance.reduce((sum, s) => sum + s.attendancePct, 0) / withAttendance.length)
      : null;
    const avgScore = results.length
      ? Math.round(
          results.reduce((sum, r) => sum + (Number(r.marks) / Number(r.total || 100)) * 100, 0) /
            results.length
        )
      : null;
    return { honorCount, avgAtt, avgScore };
  }, [students, results]);

  const publishNotice = async (e) => {
    e.preventDefault();
    if (!form.titleEn.trim() || !form.bodyEn.trim()) {
      showToast(lang === 'ur' ? 'عنوان اور تفصیل درج کریں' : 'Please enter notice title and details');
      return;
    }
    try {
      await addNotice(form);
      setNoticeModal(false);
      setForm({ titleEn: '', titleUr: '', bodyEn: '', category: 'Events', audience: 'All' });
      showToast(lang === 'ur' ? 'نیا سرکاری اعلان شائع ہو گیا!' : 'School notice published across all portals!');
    } catch {
      showToast(lang === 'ur' ? 'اعلان شائع نہیں ہو سکا' : 'Notice could not be published');
    }
  };

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who={profile?.full_name || 'Principal'}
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
          value={stats.avgAtt == null ? '—' : `${stats.avgAtt}%`}
          delta={stats.avgAtt == null ? (lang === 'ur' ? 'حاضری کا ریکارڈ نہیں' : 'No attendance records yet') : (lang === 'ur' ? 'درج شدہ حاضری کی اوسط' : 'Average of recorded attendance')}
          icon="checkCircle"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'تعلیمی اوسط' : 'Academic Term Avg'}
          value={stats.avgScore == null ? '—' : `${stats.avgScore}%`}
          delta={stats.avgScore == null ? (lang === 'ur' ? 'نتائج درج نہیں' : 'No results recorded yet') : (lang === 'ur' ? 'درج شدہ نتائج کی اوسط' : 'Average of recorded results')}
          icon="chart"
          tile="tile-purple"
        />
        <StatCard
          label={lang === 'ur' ? 'آنر رول طلبہ' : 'Honor Roll Students'}
          value={stats.honorCount}
          delta={lang === 'ur' ? '90% یا زائد اوسط' : 'Average 90%+'}
          icon="award"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'فعال اعلانات' : 'Active Notices'}
          value={notices.length}
          delta={lang === 'ur' ? 'شائع شدہ اعلانات' : 'Published notices'}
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
            {sectionChart.length ? (
              <BarChart
                data={sectionChart}
                lang={lang}
                primaryLabel={lang === 'ur' ? 'حاضری %' : 'Present %'}
                secondaryLabel={lang === 'ur' ? 'غیر حاضر %' : 'Absent %'}
              />
            ) : (
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                {lang === 'ur'
                  ? 'ابھی کسی سیکشن کا حاضری ریکارڈ موجود نہیں۔'
                  : 'No attendance records have been logged for any section yet.'}
              </p>
            )}
          </Card>

          <Card>
            <h3 style={{ marginBottom: 14 }}>
              {lang === 'ur' ? 'سیکشن کارکردگی' : 'Section Academic Benchmark'}
            </h3>
            <div className="list-stack">
              {sectionStats.every((s) => s.students === 0) && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur' ? 'ابھی کوئی طالب علم درج نہیں۔' : 'No students are enrolled yet.'}
                </p>
              )}
              {sectionStats.map((s) => (
                s.students === 0 ? null : s.average == null ? (
                  <p key={s.section} style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur'
                      ? `${sectionLabel(s.section, lang)} — ${s.students} طلبہ · ابھی کوئی نتیجہ درج نہیں`
                      : `${sectionLabel(s.section, lang)} — ${s.students} students · no results recorded yet`}
                  </p>
                ) : (
                  <ProgressBar
                    key={s.section}
                    value={s.average}
                    label={
                      lang === 'ur'
                        ? `${sectionLabel(s.section, lang)} — ${s.students} طلبہ`
                        : `${sectionLabel(s.section, lang)} — ${s.students} students`
                    }
                  />
                )
              ))}
            </div>
          </Card>

          <NoticesCard notices={notices} />

          <Card>
            <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'امتحانی شیڈول' : 'Examination Schedule'}</h3>
            {(data?.exams || []).length ? (
              <div className="list-stack">
                {(data.exams || []).slice(0, 4).map((exam) => (
                  <div key={exam.id} className="row-item">
                    <div>
                      <strong>
                        {lang === 'ur'
                          ? exam.examName?.ur || exam.examName?.en
                          : exam.examName?.en || exam.examName?.ur}
                      </strong>
                      <small>
                        {formatDate(exam.examDate, lang)} ·{' '}
                        {lang === 'ur'
                          ? exam.subject?.ur || exam.subject?.en
                          : exam.subject?.en || exam.subject?.ur}
                        {exam.startTime ? ` · ${exam.startTime}` : ''}
                      </small>
                    </div>
                    <Badge tone="purple">{exam.section}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', margin: '0 0 12px' }}>
                {lang === 'ur'
                  ? 'ابھی کوئی امتحانی ڈیٹ شیٹ شائع نہیں ہوئی۔'
                  : 'No examination datesheet has been published yet.'}
              </p>
            )}
            <div className="actions-row" style={{ marginTop: 12 }}>
              <Button size="sm" onClick={() => setTab('exams')}>
                {lang === 'ur' ? 'ڈیٹ شیٹ کھولیں' : 'Open Datesheet'}
              </Button>
              <Link href="/notices" className="btn btn-ghost btn-sm">
                {lang === 'ur' ? 'اعلانات دیکھیں' : 'View Notices'}
              </Link>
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
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.section, lang) },
              { key: 'attendancePct', label: lang === 'ur' ? 'حاضری' : 'Attendance', numeric: true, render: (r) => <strong className="num">{r.attendancePct == null ? '—' : `${r.attendancePct}%`}</strong> },
              {
                key: 'status',
                label: lang === 'ur' ? 'صورتحال' : 'Standing',
                render: (r) => (
                  r.attendancePct == null ? (
                    <Badge tone="purple">{lang === 'ur' ? 'ریکارڈ نہیں' : 'No records'}</Badge>
                  ) : (
                    <Badge tone={r.attendancePct >= 92 ? 'green' : r.attendancePct >= 85 ? 'amber' : 'red'}>
                      {r.attendancePct >= 92
                        ? (lang === 'ur' ? 'بہترین' : 'Excellent')
                        : r.attendancePct >= 85
                          ? (lang === 'ur' ? 'زیرِ نگرانی' : 'Watchlist')
                          : (lang === 'ur' ? 'توجہ درکار' : 'Action Required')}
                    </Badge>
                  )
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
              { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
              { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.section, lang) },
              { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
              { key: 'marks', label: lang === 'ur' ? 'نمبر' : 'Score', numeric: true, render: (r) => <span className="num">{r.marks}/{r.total}</span> },
              { key: 'grade', label: lang === 'ur' ? 'گریڈ' : 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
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
              { key: 'name', label: lang === 'ur' ? 'استاد' : 'Teacher' },
              { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
              { key: 'classes', label: lang === 'ur' ? 'تفویض شدہ جماعتیں' : 'Classes Assigned' },
              { key: 'email', label: lang === 'ur' ? 'ای میل' : 'Email' },
              { key: 'status', label: lang === 'ur' ? 'حالت' : 'Status', render: (r) => <Badge tone={r.status === 'Active' ? 'green' : 'amber'}>{statusLabel(r.status, lang)}</Badge> },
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
            {!notices.length && (
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                {lang === 'ur' ? 'ابھی کوئی اعلان شائع نہیں ہوا۔' : 'No notices have been published yet.'}
              </p>
            )}
            {notices.map((n) => (
              <div key={n.id} className="row-item">
                <div>
                  <strong>{tr(n.title)}</strong>
                  <small>{tr(n.body)}</small>
                  <small style={{ display: 'block', marginTop: 4 }}>
                    {formatDate(n.publishedAt || n.date, lang)} • {lang === 'ur' ? 'سامعین' : 'Audience'}: {lang === 'ur' && n.audience === 'All' ? 'تمام' : n.audience}
                  </small>
                </div>
                <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'exams' && (
        <ExamSchedulePanel initialExams={data?.exams || []} canManage />
      )}

      {tab === 'analytics' && <AnalyticsPanel initialAnalytics={data?.analytics || null} />}

      {tab === 'bulk' && (
        <BulkCsvPanel types={['staff', 'fees', 'attendance', 'results']} />
      )}

      {tab === 'audit' && <AuditLogPanel initialLogs={data?.auditLogs || []} />}

      {tab === 'deliveries' && <DeliveryPanel initialDeliveries={data?.deliveries || []} />}

      <Modal
        open={noticeModal}
        onClose={() => setNoticeModal(false)}
        title={lang === 'ur' ? 'نیا سرکاری اعلان شائع کریں' : 'Publish Official Notice'}
      >
        <form onSubmit={publishNotice}>
          <FormField label={lang === 'ur' ? 'اعلان کا عنوان (انگریزی)' : 'Notice Title (English)'} htmlFor="pn-title" required>
            <Input
              id="pn-title"
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              placeholder={lang === 'ur' ? 'مثلاً اسپورٹس ڈے اور والدین ملاقات کا شیڈول' : 'e.g., Sports Day & PTM Schedule'}
            />
          </FormField>
          <FormField label={lang === 'ur' ? 'اعلان کا عنوان (اردو — اختیاری)' : 'Notice Title (Urdu — optional)'} htmlFor="pn-ur">
            <Input
              id="pn-ur"
              value={form.titleUr}
              onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
              placeholder="اسپورٹس ڈے اور والدین ملاقات کا شیڈول"
            />
          </FormField>
          <div className="grid grid-2">
            <FormField label={lang === 'ur' ? 'قسم' : 'Category'} htmlFor="pn-cat">
              <Select
                id="pn-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Events">{lang === 'ur' ? 'تقریبات' : 'Events'}</option>
                <option value="Exams">{lang === 'ur' ? 'امتحانات' : 'Exams'}</option>
                <option value="Holidays">{lang === 'ur' ? 'تعطیلات' : 'Holidays'}</option>
                <option value="Fees">{lang === 'ur' ? 'فیس' : 'Fees'}</option>
              </Select>
            </FormField>
            <FormField label={lang === 'ur' ? 'ہدف سامعین' : 'Target Audience'} htmlFor="pn-aud">
              <Select
                id="pn-aud"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
              >
                <option value="All">{lang === 'ur' ? 'تمام (پورا کیمپس)' : 'All (Campus-Wide)'}</option>
                <option value="Parents">{lang === 'ur' ? 'والدین' : 'Parents'}</option>
                <option value="Students">{lang === 'ur' ? 'طلبہ' : 'Students'}</option>
                <option value="Teachers">{lang === 'ur' ? 'اساتذہ' : 'Teachers'}</option>
              </Select>
            </FormField>
          </div>
          <FormField label={lang === 'ur' ? 'اعلان کی تفصیل' : 'Announcement Details'} htmlFor="pn-body" required>
            <Textarea
              id="pn-body"
              rows={3}
              value={form.bodyEn}
              onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
              placeholder={lang === 'ur' ? 'طلبہ اور والدین کے لیے واضح ہدایات لکھیں…' : 'Write clear instructions for students and parents...'}
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setNoticeModal(false)}>
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit">{lang === 'ur' ? 'اعلان شائع کریں' : 'Publish Notice'}</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
