'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { BadgeIllustration, ProgramKid } from '../../../components/Illustrations';
import DashboardLayout from '../../../components/DashboardLayout';
import { Badge, Button, Card, ProgressBar } from '../../../components/ui';
import { useProfile } from '../../../lib/useProfile';
import { formatDate } from '@/lib/format';

export default function PrimaryStudentClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const { profile } = useProfile(initialProfile);
  const [quests, setQuests] = useState(data?.homework || []);
  const [syncing, setSyncing] = useState(null);

  const displayName = profile?.full_name || (lang === 'ur' ? 'طالب علم' : 'Student');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'پرائمری' : 'Primary'})`
    : (lang === 'ur' ? 'پرائمری سیکشن (PG – جماعت 4)' : 'Primary (PG – Class 4)');

  const myQuests = quests;
  const pendingCount = myQuests.filter((q) => q.status !== 'Submitted').length;
  const stars = Math.max(
    Number(data?.stars) || 0,
    myQuests.reduce((sum, q) => sum + (q.status === 'Submitted' ? q.stars || 0 : 0), 0)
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

  async function toggleQuest(q) {
    const done = q.status === 'Submitted';

    setSyncing(q.id);
    try {
      const res = await fetch(`/api/homework/${q.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: done ? 'Pending' : 'Submitted' }),
      });
      if (!res.ok) throw new Error('request failed');
      const payload = await res.json().catch(() => ({}));
      const nextStatus = done ? 'Pending' : 'Submitted';
      const earned = Number(payload.submission?.stars ?? (nextStatus === 'Submitted' ? 20 : 0)) || 0;
      setQuests((rows) =>
        rows.map((row) =>
          row.id === q.id ? { ...row, status: nextStatus, stars: earned } : row
        )
      );
      showToast(
        !done
          ? lang === 'ur' ? `شاباش! آپ نے ${earned} ستارے جیتے!` : `Awesome job! You earned +${earned} stars!`
          : lang === 'ur' ? 'کام دوبارہ فعال ہو گیا' : 'Task marked active again'
      );
    } catch {
      showToast(lang === 'ur' ? 'محفوظ نہیں ہو سکا، دوبارہ کوشش کریں' : 'Could not save. Please try again.');
    } finally {
      setSyncing(null);
    }
  }

  return (
    <DashboardLayout profile={profile} who={displayName} className="student-home">
          <div className="dash-hero">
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
            <div className="kid-portrait">
              <ProgramKid section="primary" />
            </div>
          </div>

          <div className="quick-tiles-5" style={{ marginBottom: 20 }}>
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
          </div>

          <div className="cheer-strip">
            <span className="cheer-star"><Icon name="star" size={26} /></span>
            <div>
              <strong>
                {myQuests.length === 0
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

          <div className="split-2">
            <Card id="quests">
              <div className="card-head">
                <h3>{lang === 'ur' ? 'آج کے مزے دار کام (Quests)' : "Today's Learning Quests"}</h3>
                <Badge tone="purple">{pendingCount} {lang === 'ur' ? 'باقی' : 'pending'}</Badge>
              </div>
              <div className="list-stack">
                {!myQuests.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {lang === 'ur' ? 'ابھی آپ کی جماعت کے لیے کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned to your section yet.'}
                  </p>
                )}
                {myQuests.map((q) => {
                  const done = q.status === 'Submitted';
                  return (
                    <div key={q.id} className="row-item">
                      <span className="quest-mark" aria-hidden="true">
                        {q.subject.charAt(0)}
                      </span>
                      <div>
                        <strong>
                          {q.subject}: {tr(q.title)}
                        </strong>
                        <small>{lang === 'ur' ? 'آخری تاریخ: ' : 'Due: '}{formatDate(q.dueDate || q.due, lang)}</small>
                      </div>
                      <Button
                        size="sm"
                        variant={done ? 'green' : 'primary'}
                        disabled={syncing === q.id}
                        onClick={() => toggleQuest(q)}
                      >
                        <Icon name="star" size={14} />
                        {done
                          ? lang === 'ur' ? 'مکمل!' : 'Done!'
                          : lang === 'ur' ? 'مکمل کریں' : 'Claim Star'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'میرے درج شدہ نمبر' : 'My Recorded Marks'}
              </h3>
              <div className="list-stack">
                {!subjectProgress.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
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
              <div className="badge-panel">
                <BadgeIllustration earned={stars > 0} />
                <div>
                  <strong>
                    {lang === 'ur' ? `${stars} ستارے حاصل` : `${stars} stars earned`}
                  </strong>
                  <p style={{ fontSize: '0.84rem' }}>
                    {stars > 0
                      ? (lang === 'ur' ? 'مزید ستاروں کے لیے نئے ہوم ورک مکمل کریں۔' : 'Complete more homework tasks to earn additional stars.')
                      : (lang === 'ur' ? 'پہلا ستارہ جیتنے کے لیے ہوم ورک جمع کرائیں۔' : 'Submit a homework task to earn your first stars.')}
                  </p>
                </div>
              </div>
            </Card>
          </div>
    </DashboardLayout>
  );
}
