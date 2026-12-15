'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { ProgramKid } from '../../../components/Illustrations';
import StudentSidebar from '../../../components/StudentSidebar';
import { Badge, BarChart, Button, Card, Modal, ProgressRing, Table, Tabs } from '../../../components/ui';
import { EXAM_SCHEDULE_SECONDARY } from '@/lib/schoolData';
import { useProfile } from '../../../lib/useProfile';

const QUICK = [
  { href: '/courses', icon: 'video', en: 'Live Lectures', sub: 'Join Now', ur: 'لائیو لیکچرز', subUr: 'ابھی شامل ہوں' },
  { href: '/quiz', icon: 'clipboard', en: 'Quizzes', sub: 'Test Your Knowledge', ur: 'کوئزز', subUr: 'اپنا علم آزمائیں' },
  { href: '/results', icon: 'chart', en: 'Results', sub: 'Check Marks', ur: 'نتائج', subUr: 'نمبر دیکھیں' },
  { href: '/courses', icon: 'download', en: 'Study Material', sub: 'Download', ur: 'مطالعاتی مواد', subUr: 'ڈاؤن لوڈ' },
];
const PERF = [
  { en: 'Tests', ur: 'ٹیسٹ', v: 92, color: '#6e4cf5' },
  { en: 'Assignments', ur: 'اسائنمنٹس', v: 88, color: '#22c55e' },
  { en: 'Attendance', ur: 'حاضری', v: 95, color: '#f59e0b' },
];

const EMPTY = [];

export default function SecondaryStudentClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const homework = data?.homework || EMPTY;
  const lectures = data?.lectures || EMPTY;
  const results = data?.results || EMPTY;
  const { profile } = useProfile(initialProfile);

  async function toggleHomeworkStatus(id) {
    const row = homework.find((h) => h.id === id);
    const next = row?.status === 'Submitted' ? 'Pending' : 'Submitted';
    const res = await fetch(`/api/homework/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) throw new Error('submit failed');
    router.refresh();
  }
  const [tab, setTab] = useState('analytics');
  const [activeLecture, setActiveLecture] = useState(null);

  const displayName = profile?.full_name || (lang === 'ur' ? 'احمد رضا' : 'Ahmed Raza');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'میٹرک 9–10' : 'Class 9 – 10'})`
    : lang === 'ur'
    ? 'جماعت 10-A (میٹرک 9–10)'
    : 'Class 10-A (Class 9 – 10)';
  const firstName = displayName.split(' ')[0];

  const myHomework = homework.filter((h) => h.section === 'Secondary');
  const myLectures = lectures.filter((l) => l.level === 'Secondary' || l.level === 'Middle');
  const myResults = results.filter((r) => r.section === 'Secondary');
  const shortLabel = { Physics: 'Physics', Chemistry: 'Chem', Mathematics: 'Math', 'Computer Science': 'Comp Sci' };
  const chartData = myResults.map((r) => ({
    label: shortLabel[r.subject] || r.subject,
    primary: r.marks,
    secondary: 100 - r.marks,
  }));

  const TABS = [
    { id: 'analytics', label: lang === 'ur' ? 'کارکردگی تجزیہ' : 'Analytics', icon: 'chart' },
    { id: 'lectures', label: lang === 'ur' ? 'لیکچرز و نوٹس' : 'Lectures & Notes', icon: 'video' },
    { id: 'assignments', label: lang === 'ur' ? 'اسائنمنٹس' : 'Assignments', icon: 'clipboard' },
    { id: 'exams', label: lang === 'ur' ? 'ڈیٹ شیٹ' : 'Exam Schedule', icon: 'calendar' },
  ];

  return (
    <div className="container page">
      <div className="dash">
        <StudentSidebar
          name={displayName}
          cls={displayClass}
          dashboardHref="/student/secondary"
        />

        <div className="dash-main">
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
              <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'آپ کی کارکردگی' : 'Your Performance'}</h3>
              <div className="perf">
                <ProgressRing value={92} size={104} label="Overall performance" />
                <ul className="perf-list">
                  {PERF.map((x) => (
                    <li key={x.en}>
                      <i style={{ background: x.color }} />
                      <span>{lang === 'ur' ? x.ur : x.en}</span>
                      <b className="num">{x.v}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'حالیہ سرگرمی' : 'Recent Activity'}</h3>
                <Link href="/results" className="text-link">{lang === 'ur' ? 'سب دیکھیں' : 'View All'} →</Link>
              </div>
              <div className="list-stack">
                <div className="row-item">
                  <div>
                    <strong>{lang === 'ur' ? 'مکمل: الجبرا کوئز' : 'Completed: Algebra Quiz'}</strong>
                    <small>{lang === 'ur' ? '2 گھنٹے پہلے' : '2 hours ago'}</small>
                  </div>
                </div>
                <div className="row-item">
                  <div>
                    <strong>{lang === 'ur' ? 'دیکھا: مثلثیات لیکچر' : 'Watched: Trigonometry Lecture'}</strong>
                    <small>{lang === 'ur' ? '3 گھنٹے پہلے' : '3 hours ago'}</small>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Tabs tabs={TABS} active={tab} onChange={setTab} ariaLabel="Secondary student tabs" />

          {tab === 'analytics' && (
            <div className="split-2">
              <Card>
                <div className="card-head">
                  <h3>{lang === 'ur' ? 'مضمون وار کارکردگی' : 'Subject Score Analytics'}</h3>
                  <Badge tone="purple">Mid-Term 2026</Badge>
                </div>
                <BarChart
                  data={chartData}
                  primaryLabel={lang === 'ur' ? 'حاصل شدہ %' : 'Score %'}
                  secondaryLabel={lang === 'ur' ? 'بہتری کا مارجن' : 'Improvement Margin'}
                />
              </Card>

              <Card>
                <div className="card-head">
                  <h3>{lang === 'ur' ? 'تفصیلی نمبرز' : 'Subject Grades'}</h3>
                  <Link href="/results" className="text-link">Official Transcript →</Link>
                </div>
                <div className="list-stack">
                  {myResults.map((r) => (
                    <div key={r.id} className="row-item">
                      <div>
                        <strong>{r.subject}</strong>
                        <small>{r.term}</small>
                      </div>
                      <Badge tone="green">
                        <span className="num">{r.marks}/100 ({r.grade})</span>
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
                <h3>{lang === 'ur' ? 'میٹرک لیکچرز اور نوٹس' : 'Recorded Matric Lectures & Study Notes'}</h3>
                <Link href="/courses/physics" className="btn btn-ghost btn-sm">Open Physics Course</Link>
              </div>
              <div className="list-stack">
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
                      <Icon name="play" size={14} /> Open Lesson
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
                {myHomework.map((hw) => {
                  const done = hw.status === 'Submitted';
                  return (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject}: {tr(hw.title)}
                        </strong>
                        <small>Due: {hw.due}</small>
                      </div>
                      <div className="actions-row">
                        <Badge tone={done ? 'green' : 'amber'}>{hw.status}</Badge>
                        <Button
                          size="sm"
                          variant={done ? 'ghost' : 'primary'}
                          onClick={async () => {
                            try {
                              await toggleHomeworkStatus(hw.id);
                              showToast(!done ? 'Lab assignment submitted!' : 'Reverted to Pending');
                            } catch {
                              showToast('Could not update homework');
                            }
                          }}
                        >
                          {done ? 'Submitted' : 'Upload & Submit'}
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
                <h3>{lang === 'ur' ? 'میٹرک امتحانی ڈیٹ شیٹ 2026' : 'Final Term Date Sheet (Dec 2026)'}</h3>
                <Link href="/quiz" className="btn btn-sm">Board Prep Quiz</Link>
              </div>
              <Table
                keyField="date"
                columns={[
                  { key: 'date', label: 'Date' },
                  { key: 'day', label: 'Day', render: (r) => tr(r.day) },
                  { key: 'subject', label: 'Paper', render: (r) => tr(r.subject) },
                  { key: 'time', label: 'Time' },
                  { key: 'room', label: 'Hall' },
                ]}
                rows={EXAM_SCHEDULE_SECONDARY}
              />
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(activeLecture)}
        onClose={() => setActiveLecture(null)}
        title={activeLecture ? tr(activeLecture.title) : ''}
      >
        {activeLecture && (
          <div>
            <div
              style={{
                background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
                color: '#fff',
                borderRadius: 16,
                padding: '36px 20px',
                textAlign: 'center',
                marginBottom: 14,
              }}
            >
              <Icon name="video" size={38} />
              <p style={{ color: '#e0e7ff', marginTop: 8, fontWeight: 600 }}>
                {activeLecture.subject} — {activeLecture.duration}
              </p>
              <small style={{ color: '#c4b5fd' }}>{activeLecture.teacher}</small>
            </div>
            <p>Board-focused derivations, worked numericals, and revision summary included.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
