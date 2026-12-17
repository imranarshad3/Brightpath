'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { ProgramKid, SubjectArtwork } from '../../../components/Illustrations';
import DashboardLayout from '../../../components/DashboardLayout';
import NoticesCard from '../../../components/NoticesCard';
import { Badge, Button, Card, Modal, Table, Tabs } from '../../../components/ui';
import { useProfile } from '../../../lib/useProfile';
import { formatDate, statusLabel, termLabel } from '@/lib/format';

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

  const displayName = profile?.full_name || (lang === 'ur' ? 'طالب علم' : 'Student');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'مڈل 5–8' : 'Class 5 – 8'})`
    : (lang === 'ur' ? 'مڈل سیکشن (جماعت 5–8)' : 'Middle (Class 5–8)');
  const firstName = displayName.split(' ')[0];

  const myHomework = homework.filter((h) => h.section === 'Middle');
  const myLectures = lectures.filter((l) => l.level === 'Middle' || l.level === 'Primary');
  const myResults = results.filter((r) => r.section === 'Middle');
  const notices = data?.notices || EMPTY;
  const stars = Number(data?.stars) || 0;
  const overall = myResults.length
    ? Math.round(
        myResults.reduce((sum, r) => sum + (Number(r.marks) / Number(r.total || 100)) * 100, 0) /
          myResults.length
      )
    : null;

  const TABS = [
    { id: 'overview', label: lang === 'ur' ? 'جائزہ' : 'Overview', icon: 'home' },
    { id: 'homework', label: lang === 'ur' ? 'ہوم ورک' : 'Homework', icon: 'clipboard', count: myHomework.length },
    { id: 'lectures', label: lang === 'ur' ? 'ریکارڈڈ لیکچرز' : 'Lectures', icon: 'video', count: myLectures.length },
    { id: 'results', label: lang === 'ur' ? 'نتائج' : 'Results', icon: 'chart' },
    { id: 'activities', label: lang === 'ur' ? 'سرگرمیاں' : 'Activities', icon: 'sparkles' },
  ];

  return (
    <DashboardLayout profile={profile} who={displayName}>
          <div className="dash-hero">
            <h1>
              {lang === 'ur' ? `خوش آمدید، ${firstName}!` : `Welcome Back, ${firstName}!`}
            </h1>
            <p>{lang === 'ur' ? 'آئیے آج کا دن کارآمد بنائیں۔' : "Let's make today productive."}</p>
            <div className="hero-mini">
              <small>{lang === 'ur' ? 'درج شدہ نتائج کا اوسط' : 'Average of recorded results'}</small>
              <b className="num">{overall == null ? '—' : `${overall}%`}</b>
              {overall != null && (
                <div className="progress" role="progressbar" aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100} aria-label={lang === 'ur' ? 'درج شدہ نتائج کا اوسط' : 'Average of recorded results'}>
                  <i style={{ width: `${overall}%` }} />
                </div>
              )}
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

          <Tabs tabs={TABS} active={tab} onChange={setTab} ariaLabel={lang === 'ur' ? 'مڈل طالب علم کے حصے' : 'Middle student sections'} />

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
                  {!myHomework.length && (
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {lang === 'ur' ? 'ابھی کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned yet.'}
                    </p>
                  )}
                  {myHomework.map((hw) => (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject}: {tr(hw.title)}
                        </strong>
                        <small>{lang === 'ur' ? 'آخری تاریخ' : 'Due'}: {formatDate(hw.dueDate || hw.due, lang)}</small>
                      </div>
                      <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="list-stack">
                <Card className="streak-card">
                  <span className="streak-flame"><Icon name="star" size={30} /></span>
                  <div>
                    <small>{lang === 'ur' ? 'حاصل کردہ ستارے' : 'Stars Earned'}</small>
                    <b className="num">{stars}</b>
                  </div>
                </Card>
                <NoticesCard notices={notices} />
              </div>
            </div>
          )}

          {tab === 'homework' && (
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'ہوم ورک اور اسائنمنٹس' : 'Middle Section Homework'}
              </h3>
              <div className="list-stack">
                {!myHomework.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned yet.'}
                  </p>
                )}
                {myHomework.map((hw) => {
                  const done = hw.status === 'Submitted';
                  return (
                    <div key={hw.id} className="row-item">
                      <div>
                        <strong>
                          {hw.subject} — {tr(hw.title)}
                        </strong>
                        <small>
                          {hw.className} • {lang === 'ur' ? 'آخری تاریخ' : 'Due'} {formatDate(hw.dueDate || hw.due, lang)}
                        </small>
                      </div>
                      <div className="actions-row">
                        <Badge tone={done ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>
                        <Button
                          size="sm"
                          variant={done ? 'ghost' : 'primary'}
                          onClick={async () => {
                            try {
                              await toggleHomeworkStatus(hw.id);
                              showToast(!done
                                ? (lang === 'ur' ? 'ہوم ورک جمع ہو گیا!' : 'Homework submitted!')
                                : (lang === 'ur' ? 'دوبارہ واجب الادا نشان زد ہو گیا' : 'Marked back to Pending'));
                            } catch {
                              showToast(lang === 'ur' ? 'ہوم ورک اپ ڈیٹ نہیں ہو سکا' : 'Could not update homework');
                            }
                          }}
                        >
                          {done ? (lang === 'ur' ? 'واپس لیں' : 'Undo Submit') : (lang === 'ur' ? 'کام جمع کرائیں' : 'Submit Work')}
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
                  { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
                  { key: 'term', label: lang === 'ur' ? 'ٹرم' : 'Term', render: (r) => termLabel(r.term, lang) },
                  { key: 'marks', label: lang === 'ur' ? 'نمبر' : 'Marks', numeric: true, render: (r) => <strong className="num">{r.marks}/{r.total}</strong> },
                  { key: 'grade', label: lang === 'ur' ? 'گریڈ' : 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
                ]}
                rows={myResults}
              />
            </Card>
          )}

          {tab === 'activities' && (
            <div className="grid grid-2">
              <Card>
                <h3>{lang === 'ur' ? 'اعلانات اور سرگرمیاں' : 'Notices & Activities'}</h3>
                <p style={{ margin: '8px 0 14px', color: 'var(--muted)' }}>
                  {lang === 'ur'
                    ? 'کلب اور سرگرمیوں کے اعلانات شائع ہونے پر اطلاعات میں دکھائیں گے۔'
                    : 'Club and activity announcements appear in Notices when the school publishes them.'}
                </p>
                <Link href="/notices" className="btn btn-ghost btn-sm">
                  {lang === 'ur' ? 'اعلانات دیکھیں' : 'View Notices'}
                </Link>
              </Card>
              <Card>
                <h3>{lang === 'ur' ? 'آن لائن کوئز' : 'Online Quizzes'}</h3>
                <p style={{ margin: '8px 0 14px', color: 'var(--muted)' }}>
                  {lang === 'ur'
                    ? 'اپنی جماعت کے کوئز کا انتخاب کریں اور فوری نتیجہ دیکھیں۔'
                    : 'Choose a quiz for your section and see your score immediately.'}
                </p>
                <Link href="/quiz" className="btn btn-sm">{lang === 'ur' ? 'کوئز کھیلیں' : 'Take a Quiz'}</Link>
              </Card>
            </div>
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
                <strong>{activeLecture.duration}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'اساتذہ' : 'Faculty'}</span>
                <strong>{activeLecture.teacher}</strong>
              </div>
            </div>
            <p>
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
