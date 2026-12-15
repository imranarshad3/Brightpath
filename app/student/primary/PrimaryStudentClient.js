'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { BadgeIllustration, ProgramKid } from '../../../components/Illustrations';
import StudentSidebar from '../../../components/StudentSidebar';
import { Badge, Button, Card, ProgressBar } from '../../../components/ui';
import { useProfile } from '../../../lib/useProfile';

const FUN_SUBJECTS = [
  { key: 'math', labelEn: 'Numbers & Fun Math', labelUr: 'اعداد اور مزے دار ریاضی', pct: 85 },
  { key: 'english', labelEn: 'Phonics & Reading', labelUr: 'انگریزی پڑھائی اور کہانیاں', pct: 74 },
  { key: 'science', labelEn: 'Nature Explorer', labelUr: 'فطرت اور سائنس دریافت', pct: 90 },
  { key: 'urdu', labelEn: 'Urdu Nazm & Stories', labelUr: 'اردو نظم و کہانیاں', pct: 80 },
];

function formatDue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toQuest(row) {
  return {
    id: row.id,
    section: 'Primary',
    subject: row.subject,
    title: { en: row.title, ur: row.title_ur || row.title },
    due: formatDue(row.due_date),
    status: row.status,
  };
}

export default function PrimaryStudentClient({ initialProfile }) {
  const { lang, tr, homework, toggleHomeworkStatus, showToast } = useApp();
  const { profile } = useProfile(initialProfile);
  const [liveHomework, setLiveHomework] = useState(null);
  const [syncing, setSyncing] = useState(null);

  const displayName = profile?.full_name || (lang === 'ur' ? 'علی رضا' : 'Ali Raza');
  const displayClass = profile?.class_name
    ? `${profile.class_name} (${lang === 'ur' ? 'پرائمری' : 'Primary'})`
    : lang === 'ur'
    ? 'جماعت 4-A (پرائمری)'
    : 'Class 4-A (PG – Class 4)';

  // Signed-in students read their homework from Supabase; signed-out visitors
  // keep the demo data so the public preview still looks complete.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/homework', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.homework)) {
          setLiveHomework(data.homework.map(toQuest));
        }
      } catch {
        // Keep demo data when the API is unreachable.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const myQuests =
    liveHomework ?? homework.filter((h) => h.section === 'Primary');

  async function toggleQuest(q) {
    const done = q.status === 'Submitted';
    if (!liveHomework) {
      toggleHomeworkStatus(q.id);
      return;
    }

    setSyncing(q.id);
    try {
      const res = await fetch(`/api/homework/${q.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: done ? 'Pending' : 'Submitted' }),
      });
      if (!res.ok) throw new Error('request failed');
      setLiveHomework((rows) =>
        (rows || []).map((row) =>
          row.id === q.id ? { ...row, status: done ? 'Pending' : 'Submitted' } : row
        )
      );
      showToast(
        !done
          ? lang === 'ur' ? 'شاباش! آپ نے 1 ستارہ جیت لیا!' : 'Awesome job! You earned +20 Stars!'
          : lang === 'ur' ? 'کام دوبارہ فعال ہو گیا' : 'Task marked active'
      );
    } catch {
      showToast(lang === 'ur' ? 'محفوظ نہیں ہو سکا، دوبارہ کوشش کریں' : 'Could not save. Please try again.');
    } finally {
      setSyncing(null);
    }
  }

  return (
    <div className="container page student-home">
      <div className="dash">
        <StudentSidebar
          name={displayName}
          cls={displayClass}
          dashboardHref="/student/primary"
        />

        <div className="dash-main">
          <div className="dash-hero">
            <span className="dash-eyebrow">
              {lang === 'ur' ? `پرائمری سیکشن · ${profile?.class_name || 'جماعت 4-A'}` : `Primary Section · ${profile?.class_name || 'Class 4-A'}`}
            </span>
            <h1>{lang === 'ur' ? `السلام علیکم، ${displayName.split(' ')[0]} 👋` : `Assalam o Alaikum, ${displayName.split(' ')[0]} 👋`}</h1>
            <p>{lang === 'ur' ? 'سیکھتے رہیں اور آگے بڑھتے رہیں!' : 'Keep learning and growing!'}</p>
            <span className="streak-pill">
              <Icon name="flame" size={15} />
              {lang === 'ur' ? '12 دن کا تسلسل' : '12 Day Streak'}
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
              <strong>{lang === 'ur' ? 'آپ بہت اچھا کر رہے ہیں!' : "You're doing great!"}</strong>
              <p>{lang === 'ur' ? 'محنت سے پڑھیں اور مزید انعامات جیتیں۔' : 'Study hard and win more rewards.'}</p>
            </div>
            <Link href="/rewards" className="btn btn-sm">
              {lang === 'ur' ? 'انعامات دیکھیں' : 'View Rewards'} <Icon name="arrowRight" size={14} />
            </Link>
          </div>

          <div className="split-2">
            <Card id="quests">
              <div className="card-head">
                <h3>{lang === 'ur' ? 'آج کے مزے دار کام (Quests)' : "Today's Learning Quests"}</h3>
                <Badge tone="purple">{myQuests.length} Tasks</Badge>
              </div>
              <div className="list-stack">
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
                        <small>{lang === 'ur' ? 'آخری تاریخ: ' : 'Due: '}{q.due}</small>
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
                {lang === 'ur' ? 'میری سیکھنے کی رفتار' : 'My Progress'}
              </h3>
              <div className="list-stack">
                {FUN_SUBJECTS.map((s) => (
                  <ProgressBar
                    key={s.key}
                    value={s.pct}
                    label={lang === 'ur' ? s.labelUr : s.labelEn}
                  />
                ))}
              </div>
              <div className="badge-panel">
                <BadgeIllustration earned />
                <div>
                  <strong>{lang === 'ur' ? 'سپر اسٹار بیج!' : '5 Gold Badges Unlocked!'}</strong>
                  <p style={{ fontSize: '0.84rem' }}>
                    {lang === 'ur' ? 'مزید ستارے جیتنے کے لیے کوئز کھیلیں' : 'Keep your daily streak to unlock Science Star!'}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
