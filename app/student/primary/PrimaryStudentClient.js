'use client';
import Link from 'next/link';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { BadgeIllustration, ProgramKid } from '../../../components/Illustrations';
import StudentSidebar from '../../../components/StudentSidebar';
import { Badge, Button, Card, ProgressBar } from '../../../components/ui';

const FUN_SUBJECTS = [
  { key: 'math', labelEn: 'Numbers & Fun Math', labelUr: 'اعداد اور مزے دار ریاضی', pct: 85 },
  { key: 'english', labelEn: 'Phonics & Reading', labelUr: 'انگریزی پڑھائی اور کہانیاں', pct: 74 },
  { key: 'science', labelEn: 'Nature Explorer', labelUr: 'فطرت اور سائنس دریافت', pct: 90 },
  { key: 'urdu', labelEn: 'Urdu Nazm & Stories', labelUr: 'اردو نظم و کہانیاں', pct: 80 },
];

export default function PrimaryStudentClient() {
  const { lang, tr, homework, toggleHomeworkStatus, showToast } = useApp();
  const myQuests = homework.filter((h) => h.section === 'Primary');

  return (
    <div className="container page">
      <div className="dash">
        <StudentSidebar
          name="Ali Raza"
          cls={lang === 'ur' ? 'جماعت 4-A (پرائمری)' : 'Class 4-A (PG – Class 4)'}
          dashboardHref="/student/primary"
        />

        <div className="dash-main">
          <div className="dash-hero">
            <h1>{lang === 'ur' ? 'السلام علیکم، علی 👋' : 'Assalam o Alaikum, Ali 👋'}</h1>
            <p>{lang === 'ur' ? 'سیکھتے رہیں اور آگے بڑھتے رہیں!' : 'Keep learning and growing!'}</p>
            <span className="streak-pill">
              <Icon name="flame" size={15} />
              {lang === 'ur' ? '12 دن کا تسلسل' : '12 Day Streak'}
            </span>
            <ProgramKid section="primary" />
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
                      <div>
                        <strong>
                          {q.subject}: {tr(q.title)}
                        </strong>
                        <small>{lang === 'ur' ? 'آخری تاریخ: ' : 'Due: '}{q.due}</small>
                      </div>
                      <Button
                        size="sm"
                        variant={done ? 'green' : 'primary'}
                        onClick={() => {
                          toggleHomeworkStatus(q.id);
                          showToast(
                            !done
                              ? lang === 'ur' ? 'شاباش! آپ نے 1 ستارہ جیت لیا!' : 'Awesome job! You earned +20 Stars!'
                              : lang === 'ur' ? 'کام دوبارہ فعال ہو گیا' : 'Task marked active'
                          );
                        }}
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
              <div
                style={{
                  marginTop: 18,
                  padding: '14px',
                  borderRadius: 16,
                  background: 'var(--lavender)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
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
