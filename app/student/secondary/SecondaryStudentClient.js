'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { ProgramKid } from '../../../components/Illustrations';
import DashboardLayout from '../../../components/DashboardLayout';
import { Badge, BarChart, Button, Card, Modal, ProgressRing, Table, Tabs } from '../../../components/ui';
import { useProfile } from '../../../lib/useProfile';
import { formatDate, statusLabel, termLabel } from '@/lib/format';

const QUICK = [
  { href: '/courses', icon: 'video', en: 'Live Lectures', sub: 'Join Now', ur: 'لائیو لیکچرز', subUr: 'ابھی شامل ہوں' },
  { href: '/quiz', icon: 'clipboard', en: 'Quizzes', sub: 'Test Your Knowledge', ur: 'کوئزز', subUr: 'اپنا علم آزمائیں' },
  { href: '/results', icon: 'chart', en: 'Results', sub: 'Check Marks', ur: 'نتائج', subUr: 'نمبر دیکھیں' },
  { href: '/courses', icon: 'download', en: 'Study Material', sub: 'Download', ur: 'مطالعاتی مواد', subUr: 'ڈاؤن لوڈ' },
];
const EMPTY = [];

export default function SecondaryStudentClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const homework = data?.homework || EMPTY;
  const lectures = data?.lectures || EMPTY;
  const results = data?.results || EMPTY;
  const notices = data?.notices || EMPTY;
  const { profile } = useProfile(initialProfile);
  const [quests, setQuests] = useState(homework);

  async function toggleHomeworkStatus(id) {
    const row = quests.find((h) => h.id === id);
    const next = row?.status === 'Submitted' ? 'Pending' : 'Submitted';
    const res = await fetch(`/api/homework/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) throw new Error('submit failed');
    const payload = await res.json().catch(() => ({}));
    const earned = next === 'Submitted' ? Number(payload.submission?.stars ?? 0) || 0 : 0;
    setQuests((rows) => rows.map((r) => (r.id === id ? { ...r, status: next, stars: earned } : r)));
    router.refresh();
  }
  const [tab, setTab] = useState('analytics');
  const [activeLecture, setActiveLecture] = useState(null);

  const displayName = profile?.full_name || (lang === 'ur' ? 'طالب علم' : 'Student');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'میٹرک 9–10' : 'Class 9 – 10'})`
    : (lang === 'ur' ? 'سیکنڈری سیکشن (جماعت 9–10)' : 'Secondary (Class 9–10)');
  const firstName = displayName.split(' ')[0];

  const myHomework = quests.filter((h) => h.section === 'Secondary');
  const myLectures = lectures.filter((l) => l.level === 'Secondary');
  const myResults = results.filter((r) => r.section === 'Secondary');
  const shortLabel = { Physics: 'Physics', Chemistry: 'Chem', Mathematics: 'Math', 'Computer Science': 'Comp Sci' };
  const resultPct = (r) => {
    const total = Number(r.total) || 100;
    const pct = Math.round((Number(r.marks) / total) * 100);
    return Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : null;
  };
  const chartData = myResults
    .map((r) => {
      const pct = resultPct(r);
      return pct == null ? null : {
        label: shortLabel[r.subject] || r.subject,
        primary: pct,
        secondary: 100 - pct,
      };
    })
    .filter(Boolean);
  const overall = chartData.length
    ? Math.round(chartData.reduce((sum, r) => sum + r.primary, 0) / chartData.length)
    : null;
  const attendancePct = data?.attendance?.percentage;
  const hasAttendance = typeof attendancePct === 'number';
  const submittedCount = myHomework.filter((h) => h.status === 'Submitted').length;
  const homeworkPct = myHomework.length
    ? Math.round((submittedCount / myHomework.length) * 100)
    : null;
  const perfRows = [
    {
      key: 'results',
      en: 'Recorded Results',
      ur: 'درج شدہ نتائج',
      value: overall,
      tone: 'green',
    },
    {
      key: 'attendance',
      en: 'Attendance',
      ur: 'حاضری',
      value: hasAttendance ? attendancePct : null,
      tone: 'amber',
    },
    {
      key: 'assignments',
      en: 'Homework Submitted',
      ur: 'جمع کردہ ہوم ورک',
      value: homeworkPct,
      tone: 'purple',
    },
  ];

  const TABS = [
    { id: 'analytics', label: lang === 'ur' ? 'کارکردگی تجزیہ' : 'Analytics', icon: 'chart' },
    { id: 'lectures', label: lang === 'ur' ? 'لیکچرز و نوٹس' : 'Lectures & Notes', icon: 'video' },
    { id: 'assignments', label: lang === 'ur' ? 'اسائنمنٹس' : 'Assignments', icon: 'clipboard' },
    { id: 'exams', label: lang === 'ur' ? 'ڈیٹ شیٹ' : 'Exam Schedule', icon: 'calendar' },
  ];

  return (
    <DashboardLayout profile={profile} who={displayName}>
          <div className="dash-hero navy">
            <h1>
              {lang === 'ur' ? `خوش آمدید، ${firstName}!` : `Welcome Back, ${firstName}!`}
            </h1>
            <p>{lang === 'ur' ? 'بلند ہدف، بڑی کامیابی۔' : 'Aim High, Achieve More.'}</p>
            <button type="button" className="btn btn-sm" onClick={() => setTab('lectures')}>
              {lang === 'ur' ? 'لیکچرز پر جائیں' : 'Go to Lectures'} <Icon name="arrowRight" size={14} />
            </button>
            <ProgramKid section="secondary" />
          </div>

          <div className="grid grid-4" style={{ marginBottom: 20 }}>
            {QUICK.map((x) => (
              <Link key={x.en} href={x.href} className="tile-lite">
                <span className="tile-lite-ico"><Icon name={x.icon} size={22} /></span>
                <strong>{lang === 'ur' ? x.ur : x.en}</strong>
                <small>{lang === 'ur' ? x.subUr : x.sub}</small>
              </Link>
            ))}
          </div>

          <div className="split-2" style={{ marginBottom: 20 }}>
            <Card>
              <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'آپ کا تعلیمی خلاصہ' : 'Your Academic Summary'}</h3>
              {overall == null ? (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur'
                    ? 'ابھی کوئی نتیجہ درج نہیں ہوا، اس لیے اوسط کارکردگی دستیاب نہیں۔'
                    : 'No results have been recorded yet, so an overall average is not available.'}
                </p>
              ) : (
                <div className="perf">
                  <ProgressRing value={overall} size={104} label={lang === 'ur' ? 'درج شدہ نتائج کا اوسط' : 'Average recorded results'} />
                  <ul className="perf-list">
                    {perfRows.map((x) => (
                      <li key={x.key}>
                        <span>{lang === 'ur' ? x.ur : x.en}</span>
                        <b className="num">{x.value == null ? '—' : `${x.value}%`}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {overall == null && (
                <ul className="perf-list" style={{ marginTop: 12 }}>
                  {perfRows.map((x) => (
                    <li key={x.key}>
                      <span>{lang === 'ur' ? x.ur : x.en}</span>
                      <b className="num">{x.value == null ? '—' : `${x.value}%`}</b>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'آنے والا ہوم ورک' : 'Upcoming Homework'}</h3>
                <Link href="/notices" className="text-link">{lang === 'ur' ? 'اعلانات دیکھیں' : 'View Notices'} →</Link>
              </div>
              <div className="list-stack">
                {!myHomework.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned yet.'}
                  </p>
                )}
                {myHomework.slice(0, 3).map((hw) => (
                  <div key={hw.id} className="row-item">
                    <div>
                      <strong>{hw.subject}: {tr(hw.title)}</strong>
                      <small>{lang === 'ur' ? 'آخری تاریخ' : 'Due'} {formatDate(hw.dueDate || hw.due, lang)}</small>
                    </div>
                    <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Tabs tabs={TABS} active={tab} onChange={setTab} ariaLabel={lang === 'ur' ? 'سیکنڈری طالب علم کے حصے' : 'Secondary student tabs'} />

          {tab === 'analytics' && (
            <div className="split-2">
              <Card>
                <div className="card-head">
                  <h3>{lang === 'ur' ? 'مضمون وار کارکردگی' : 'Subject Score Analytics'}</h3>
                  <Badge tone="purple">{myResults.length} {lang === 'ur' ? 'نتائج' : 'results'}</Badge>
                </div>
                {chartData.length ? (
                  <BarChart
                    data={chartData}
                    lang={lang}
                    primaryLabel={lang === 'ur' ? 'حاصل شدہ %' : 'Score %'}
                    secondaryLabel={lang === 'ur' ? 'باقی %' : 'Remaining %'}
                  />
                ) : (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی نتیجہ درج نہیں ہوا۔' : 'No results have been recorded yet.'}
                  </p>
                )}
              </Card>

              <Card>
                <div className="card-head">
                  <h3>{lang === 'ur' ? 'تفصیلی نمبرز' : 'Subject Grades'}</h3>
                  <Link href="/results" className="text-link">{lang === 'ur' ? 'تمام نتائج' : 'All Results'} →</Link>
                </div>
                <div className="list-stack">
                  {!myResults.length && (
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {lang === 'ur' ? 'ابھی کوئی نتیجہ درج نہیں ہوا۔' : 'No results have been recorded yet.'}
                    </p>
                  )}
                  {myResults.map((r) => (
                    <div key={r.id} className="row-item">
                      <div>
                        <strong>{r.subject}</strong>
                        <small>{termLabel(r.term, lang)}</small>
                      </div>
                      <Badge tone="green">
                        <span className="num">{r.marks}/{r.total} ({r.grade})</span>
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === 'lectures' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'سیکنڈری لیکچرز اور نوٹس' : 'Secondary Lessons & Study Notes'}</h3>
                <Link href="/courses" className="btn btn-ghost btn-sm">
                  {lang === 'ur' ? 'کورسز دیکھیں' : 'Open Courses'}
                </Link>
              </div>
              <div className="list-stack">
                {!myLectures.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی لیکچر شائع نہیں ہوا۔' : 'No recorded lessons have been published yet.'}
                  </p>
                )}
                {myLectures.map((lec) => (
                  <div key={lec.id} className="row-item">
                    <div>
                      <strong>
                        {lec.subject}: {tr(lec.title)}
                      </strong>
                      <small>
                        {lec.teacher} • {lec.duration}
                      </small>
                    </div>
                    <Button size="sm" onClick={() => setActiveLecture(lec)}>
                      <Icon name="book" size={14} /> {lang === 'ur' ? 'تفصیل دیکھیں' : 'View Lesson'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === 'assignments' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'لیب اور تحریری اسائنمنٹس' : 'Assignments & Lab Reports'}
              </h3>
              <div className="list-stack">
                {!myHomework.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی اسائنمنٹ تفویض نہیں ہوا۔' : 'No assignments have been assigned yet.'}
                  </p>
                )}
                {myHomework.map((hw) => {
                  const done = hw.status === 'Submitted';
                  return (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject}: {tr(hw.title)}
                        </strong>
                        <small>{lang === 'ur' ? 'آخری تاریخ' : 'Due'}: {formatDate(hw.dueDate || hw.due, lang)}</small>
                      </div>
                      <div className="actions-row">
                        <Badge tone={done ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>
                        <Button
                          size="sm"
                          variant={done ? 'ghost' : 'primary'}
                          onClick={async () => {
                            try {
                              await toggleHomeworkStatus(hw.id);
                              showToast(
                                !done
                                  ? (lang === 'ur' ? 'اسائنمنٹ جمع کر دی گئی' : 'Assignment submitted')
                                  : (lang === 'ur' ? 'واپس زیرِ التوا کر دیا گیا' : 'Marked back as Pending')
                              );
                            } catch {
                              showToast(lang === 'ur' ? 'اسائنمنٹ اپ ڈیٹ نہیں ہو سکی' : 'Could not update homework');
                            }
                          }}
                        >
                          {done ? (lang === 'ur' ? 'جمع شدہ' : 'Submitted') : (lang === 'ur' ? 'اپلوڈ اور جمع کرائیں' : 'Upload & Submit')}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {tab === 'exams' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'امتحانی اطلاعات' : 'Exam Notices'}</h3>
                <Link href="/quiz" className="btn btn-sm">{lang === 'ur' ? 'کوئز کھیلیں' : 'Take a Quiz'}</Link>
              </div>
              <div className="list-stack">
                {!notices.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur'
                      ? 'ابھی کوئی امتحانی ڈیٹ شیٹ یا اطلاعات شائع نہیں ہوئیں۔'
                      : 'No exam datesheet or notices have been published yet.'}
                  </p>
                )}
                {notices.map((n) => (
                  <div key={n.id} className="row-item">
                    <div>
                      <strong>{tr(n.title)}</strong>
                      <small>{tr(n.body)}</small>
                    </div>
                    <div style={{ textAlign: 'end' }}>
                      <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
                      <small style={{ display: 'block', marginTop: 4 }}>{formatDate(n.publishedAt || n.date, lang)}</small>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

      <Modal
        open={Boolean(activeLecture)}
        onClose={() => setActiveLecture(null)}
        title={activeLecture ? tr(activeLecture.title) : ''}
      >
        {activeLecture && (
          <div>
            <div className="receipt-box" style={{ marginBottom: 14 }}>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'مضمون' : 'Subject'}</span>
                <strong>{activeLecture.subject}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'دورانیہ' : 'Duration'}</span>
                <strong>{lang === 'ur' ? String(activeLecture.duration).replace('min', 'منٹ') : activeLecture.duration}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'اساتذہ' : 'Faculty'}</span>
                <strong>{activeLecture.teacher}</strong>
              </div>
            </div>
            <p style={{ color: 'var(--muted)' }}>
              {lang === 'ur'
                ? 'اس وقت اس سبق کے ساتھ کوئی ویڈیو فائل منسلک نہیں ہے۔ دستیاب مواد اپنے کورس صفحے پر دیکھیں۔'
                : 'No video file is attached to this lesson yet. Check the course page for available study material.'}
            </p>
            <Link href="/courses" className="btn btn-sm" style={{ marginTop: 10 }}>
              {lang === 'ur' ? 'کورسز دیکھیں' : 'Open Courses'}
            </Link>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
