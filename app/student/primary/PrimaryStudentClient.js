'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import DashboardLayout from '../../../components/DashboardLayout';
import { Badge, Card, ProgressBar } from '../../../components/ui';
import StudentHomeworkWork from '../../../components/StudentHomeworkWork';
import ExamSchedulePanel from '../../../components/ExamSchedulePanel';
import { useProfile } from '../../../lib/useProfile';
import './primary.css';

export default function PrimaryStudentClient({ initialProfile, data }) {
  const { lang } = useApp();
  const { profile } = useProfile(initialProfile);
  const quests = data?.homework || [];

  const displayName = profile?.full_name || (lang === 'ur' ? 'طالب علم' : 'Student');
  const pendingCount = quests.filter((q) => q.status !== 'Submitted').length;
  const stars = Math.max(
    Number(data?.stars) || 0,
    quests.reduce((sum, q) => sum + (q.status === 'Submitted' ? q.stars || 0 : 0), 0)
  );

  const results = data?.results || [];
  const subjectProgress = (() => {
    const bySubject = new Map();
    for (const r of results) {
      const pct = Math.round((Number(r.marks) / Number(r.total || 100)) * 100);
      if (!Number.isFinite(pct)) continue;
      if (!bySubject.has(r.subject)) bySubject.set(r.subject, []);
      bySubject.get(r.subject).push(pct);
    }
    return [...bySubject.entries()].map(([subject, values]) => ({
      key: subject,
      subject,
      pct: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
    }));
  })();

  return (
    <DashboardLayout profile={profile} who={displayName} className="student-home student-primary">
      <div className="dash-hero">
        <div className="primary-welcome-copy">
          <span className="dash-eyebrow">
            {lang === 'ur'
              ? `پرائمری سیکشن · ${profile?.class_name || 'کلاس نام دستیاب نہیں'}`
              : `Primary Section · ${profile?.class_name || 'Class not assigned'}`}
          </span>
          <h1>{lang === 'ur' ? `السلام علیکم، ${displayName.split(' ')[0]} 👋` : `Assalam o Alaikum, ${displayName.split(' ')[0]} 👋`}</h1>
          <p>{lang === 'ur' ? 'سیکھتے رہیں اور آگے بڑھتے رہیں!' : 'Keep learning and growing!'}</p>
          <span className="streak-pill">
            <Icon name="star" size={15} />
            {lang === 'ur' ? `${stars} ستارے` : `${stars} stars earned`}
          </span>
        </div>
        <Image className="primary-welcome-image" src="/images/kid-primary.jpg" alt="" width={338} height={352} />
      </div>

      <nav className="quick-tiles-5" aria-label={lang === 'ur' ? 'طالب علم کے فوری لنکس' : 'Student shortcuts'}>
        <Link href="/courses" className="tile-btn tb-blue">
          <Icon name="book" size={30} />
          <span>{lang === 'ur' ? 'آج کا سبق' : "Today's Lesson"}</span>
        </Link>
        <a href="#quests" className="tile-btn tb-green">
          <Icon name="home" size={30} />
          <span>{lang === 'ur' ? 'ہوم ورک' : 'Homework'}</span>
        </a>
        <Link href="/quiz" className="tile-btn tb-amber">
          <Icon name="award" size={30} />
          <span>{lang === 'ur' ? 'کوئز' : 'Quiz'}</span>
        </Link>
        <Link href="/student/attendance" className="tile-btn tb-purple">
          <Icon name="calendar" size={30} />
          <span>{lang === 'ur' ? 'میری حاضری' : 'My Attendance'}</span>
        </Link>
        <Link href="/results" className="tile-btn tb-pink">
          <Icon name="chart" size={30} />
          <span>{lang === 'ur' ? 'میرا نتیجہ' : 'My Result'}</span>
        </Link>
      </nav>

      <div className="cheer-strip">
        <span className="cheer-star"><Image src="/images/trophy.png" alt="" width={32} height={32} /></span>
        <div>
          <strong>
            {quests.length === 0
              ? (lang === 'ur' ? 'ابھی کوئی ہوم ورک نہیں' : 'No homework assigned yet')
              : pendingCount > 0
                ? (lang === 'ur' ? `${pendingCount} کام باقی ہیں` : `${pendingCount} task${pendingCount === 1 ? '' : 's'} still pending`)
                : (lang === 'ur' ? 'تمام کام مکمل!' : 'All tasks submitted!')}
          </strong>
          <p>
            {lang === 'ur'
              ? 'ہوم ورک مکمل کرنے پر ستارے ملیں گے۔'
              : 'Complete homework tasks to earn stars in your rewards.'}
          </p>
        </div>
        <Link href="/rewards" className="btn btn-sm">
          {lang === 'ur' ? 'انعامات دیکھیں' : 'View Rewards'} <Icon name="arrowRight" size={14} />
        </Link>
      </div>

      <div className="primary-learning">
        <Card id="quests" className="primary-panel">
          <div className="card-head">
            <h2>{lang === 'ur' ? 'آج کے مزے دار کام (Quests)' : "Today's Learning Quests"}</h2>
            <Badge tone="purple">{pendingCount} {lang === 'ur' ? 'باقی' : 'pending'}</Badge>
          </div>
          <StudentHomeworkWork items={quests} />
        </Card>

        <Card className="primary-panel">
          <h2>
            {lang === 'ur' ? 'میرے درج شدہ نمبر' : 'My Recorded Marks'}
          </h2>
          <div className="list-stack">
            {!subjectProgress.length && (
              <p className="primary-marks-empty">
                <Icon name="chart" size={22} />
                {lang === 'ur' ? 'ابھی کوئی نتیجہ درج نہیں ہوا۔' : 'No results have been recorded yet.'}
              </p>
            )}
            {subjectProgress.map((s) => (
              <ProgressBar
                key={s.key}
                value={s.pct}
                label={s.subject}
              />
            ))}
          </div>
        </Card>
      </div>

      <div className="primary-exams">
        <ExamSchedulePanel initialExams={data?.exams || []} canManage={false} />
      </div>
    </DashboardLayout>
  );
}
