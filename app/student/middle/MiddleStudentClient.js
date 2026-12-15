'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { ProgramKid, SubjectArtwork } from '../../../components/Illustrations';
import StudentSidebar from '../../../components/StudentSidebar';
import NoticesCard from '../../../components/NoticesCard';
import { Badge, Button, Card, Modal, Table, Tabs } from '../../../components/ui';
import { useProfile } from '../../../lib/useProfile';

const SUBJECT_TILES = [
  { slug: 'mathematics', en: 'Mathematics', ur: 'ریاضی' },
  { slug: 'science', en: 'Science', ur: 'سائنس' },
  { slug: 'english', en: 'English', ur: 'انگریزی' },
  { slug: 'urdu', en: 'Urdu', ur: 'اردو' },
  { slug: 'social-studies', en: 'Social Studies', ur: 'معاشرتی علوم' },
];

const EMPTY = [];

export default function MiddleStudentClient({ initialProfile, data }) {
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
  const [tab, setTab] = useState('overview');
  const [activeLecture, setActiveLecture] = useState(null);

  const displayName = profile?.full_name || (lang === 'ur' ? 'سارہ خان' : 'Sara Khan');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'مڈل 5–8' : 'Class 5 – 8'})`
    : lang === 'ur'
    ? 'جماعت 7-A (مڈل 5–8)'
    : 'Class 7-A (Class 5 – 8)';
  const firstName = displayName.split(' ')[0];

  const myHomework = homework.filter((h) => h.section === 'Middle');
  const myLectures = lectures.filter((l) => l.level === 'Middle' || l.level === 'Primary');
  const myResults = results.filter((r) => r.section === 'Middle');

  const TABS = [
    { id: 'overview', label: lang === 'ur' ? 'جائزہ' : 'Overview', icon: 'home' },
    { id: 'homework', label: lang === 'ur' ? 'ہوم ورک' : 'Homework', icon: 'clipboard', count: myHomework.length },
    { id: 'lectures', label: lang === 'ur' ? 'ریکارڈڈ لیکچرز' : 'Lectures', icon: 'video', count: myLectures.length },
    { id: 'results', label: lang === 'ur' ? 'نتائج' : 'Results', icon: 'chart' },
    { id: 'activities', label: lang === 'ur' ? 'سرگرمیاں' : 'Activities', icon: 'sparkles' },
  ];

  return (
    <div className="container page">
      <div className="dash">
        <StudentSidebar
          name={displayName}
          cls={displayClass}
          dashboardHref="/student/middle"
        />

        <div className="dash-main">
          <div className="dash-hero">
            <h1>
              {lang === 'ur' ? `خوش آمدید، ${firstName}!` : `Welcome Back, ${firstName}!`}
            </h1>
            <p>{lang === 'ur' ? 'آئیے آج کا دن کارآمد بنائیں۔' : "Let's make today productive."}</p>
            <div className="hero-mini">
              <small>{lang === 'ur' ? 'آپ کی تعلیمی پیش رفت' : 'Your Learning Progress'}</small>
              <b className="num">78%</b>
              <div className="progress" role="progressbar" aria-valuenow={78} aria-valuemin={0} aria-valuemax={100} aria-label="Learning progress">
                <i style={{ width: '78%' }} />
              </div>
            </div>
            <ProgramKid section="middle" />
          </div>

          <div className="quick-tiles-5" style={{ marginBottom: 20 }}>
            {SUBJECT_TILES.map((s) => (
              <Link key={s.slug} href={`/courses/${s.slug}`} className="tile-lite">
                <span className="tile-lite-ico"><SubjectArtwork slug={s.slug} size={26} /></span>
                <strong>{lang === 'ur' ? s.ur : s.en}</strong>
              </Link>
            ))}
          </div>

          <Tabs tabs={TABS} active={tab} onChange={setTab} ariaLabel="Middle student sections" />

          {tab === 'overview' && (
            <div className="split-2">
              <Card>
                <div className="card-head">
                  <h3>{lang === 'ur' ? 'آنے والے کام' : 'Upcoming Tasks'}</h3>
                  <Button variant="ghost" size="sm" onClick={() => setTab('homework')}>
                    {lang === 'ur' ? 'سب دیکھیں' : 'See All'} <Icon name="arrowRight" size={13} />
                  </Button>
                </div>
                <div className="list-stack">
                  {myHomework.map((hw) => (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject}: {tr(hw.title)}
                        </strong>
                        <small>Due: {hw.due}</small>
                      </div>
                      <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{hw.status}</Badge>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="list-stack">
                <Card className="streak-card">
                  <span className="streak-flame"><Icon name="flame" size={30} /></span>
                  <div>
                    <small>{lang === 'ur' ? 'آپ کا تسلسل' : 'Your Streak'}</small>
                    <b className="num">{lang === 'ur' ? '15 دن' : '15 Days'}</b>
                  </div>
                </Card>
                <NoticesCard />
              </div>
            </div>
          )}

          {tab === 'homework' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'ہوم ورک اور اسائنمنٹس' : 'Middle Section Homework'}
              </h3>
              <div className="list-stack">
                {myHomework.map((hw) => {
                  const done = hw.status === 'Submitted';
                  return (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject} — {tr(hw.title)}
                        </strong>
                        <small>
                          {hw.className} • Due {hw.due}
                        </small>
                      </div>
                      <div className="actions-row">
                        <Badge tone={done ? 'green' : 'amber'}>{hw.status}</Badge>
                        <Button
                          size="sm"
                          variant={done ? 'ghost' : 'primary'}
                          onClick={async () => {
                            try {
                              await toggleHomeworkStatus(hw.id);
                              showToast(!done ? 'Homework submitted!' : 'Marked back to Pending');
                            } catch {
                              showToast('Could not update homework');
                            }
                          }}
                        >
                          {done ? 'Undo Submit' : 'Submit Work'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {tab === 'lectures' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'ریکارڈڈ ویڈیو لیکچرز' : 'Recorded Video Lectures'}
              </h3>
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
                      <Icon name="play" size={14} /> {lang === 'ur' ? 'چلائیں' : 'Watch Lecture'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === 'results' && (
            <Card>
              <div className="card-head">
                <h3>{lang === 'ur' ? 'میرے حالیہ نمبرز' : 'Subject Marks Summary'}</h3>
                <Link href="/results" className="btn btn-sm">
                  {lang === 'ur' ? 'مکمل رزلٹ کارڈ' : 'Full Report Card'}
                </Link>
              </div>
              <Table
                columns={[
                  { key: 'subject', label: 'Subject' },
                  { key: 'term', label: 'Term' },
                  { key: 'marks', label: 'Marks', numeric: true, render: (r) => <strong className="num">{r.marks}/{r.total}</strong> },
                  { key: 'grade', label: 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
                ]}
                rows={myResults}
              />
            </Card>
          )}

          {tab === 'activities' && (
            <div className="grid grid-2">
              <Card>
                <h3>STEM & Coding Club (Class 5–8)</h3>
                <p style={{ margin: '8px 0 14px' }}>
                  Build mini HTML projects and science fair models every Friday at 1:30 PM.
                </p>
                <Link href="/gallery" className="btn btn-ghost btn-sm">View Robotics Gallery</Link>
              </Card>
              <Card>
                <h3>Weekly Online Olympiad</h3>
                <p style={{ margin: '8px 0 14px' }}>
                  Practice Middle-level STEM quizzes and climb the Class 7 leaderboard.
                </p>
                <Link href="/quiz" className="btn btn-sm">Take Middle Quiz</Link>
              </Card>
            </div>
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
                background: 'linear-gradient(135deg, #1e1b4b, #4338ca)',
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
            <p>
              {lang === 'ur'
                ? 'لیکچر نوٹس اور اہم نکات نیچے دستیاب ہیں۔ مشق مکمل کرنے کے لیے کوئز آزمائیں۔'
                : 'Watch key concept walkthroughs and practice questions aligned to your Class 5–8 syllabus.'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
