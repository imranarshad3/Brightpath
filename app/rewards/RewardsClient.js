'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { BadgeIllustration } from '../../components/Illustrations';
import { Badge, Button, Card, FilterChips, Modal, ProgressBar } from '../../components/ui';

const BADGES = [
  { id: 1, titleEn: 'Quick Learner', titleUr: 'تیز سیکھنے والا', descEn: 'Completed 5 LMS video lessons in a single week.', descUr: 'ایک ہفتے میں 5 ویڈیو اسباق مکمل کیے۔', xp: 120, earned: true },
  { id: 2, titleEn: 'Quiz Master', titleUr: 'کوئز ماسٹر', descEn: 'Scored 90% or above on 3 consecutive quizzes.', descUr: 'مسلسل 3 کوئزز میں 90% یا زیادہ اسکور حاصل کیا۔', xp: 150, earned: true },
  { id: 3, titleEn: '7 Day Streak', titleUr: '7 دن تسلسل', descEn: 'Logged in and studied 7 days in a row.', descUr: 'مسلسل 7 دن پورٹل پر حاضری اور مطالعہ۔', xp: 100, earned: true },
  { id: 4, titleEn: 'Top Scorer', titleUr: 'اول پوزیشن', descEn: 'Ranked top 5% in Term Assessment.', descUr: 'ٹرم امتحان میں نمایاں 5% طلبہ میں شامل۔', xp: 200, earned: false },
  { id: 5, titleEn: 'Math Whiz', titleUr: 'ماہرِ ریاضی', descEn: 'Solved 50 practice problems in Mathematics.', descUr: 'ریاضی کے 50 مشقی سوالات حل کیے۔', xp: 140, earned: true },
  { id: 6, titleEn: 'Science Star', titleUr: 'سائنس اسٹار', descEn: 'Submitted 4 STEM lab reports on time.', descUr: '4 سائنس لیب رپورٹس وقت پر جمع کرائیں۔', xp: 160, earned: false },
  { id: 7, titleEn: 'Helpful Peer', titleUr: 'مددگار ساتھی', descEn: 'Participated actively in classroom discussions.', descUr: 'کلاس سرگرمیوں میں فعال شرکت۔', xp: 90, earned: true },
  { id: 8, titleEn: 'Perfect Score', titleUr: 'مکمل 100 فیصد', descEn: 'Achieve 100/100 in any full-length quiz.', descUr: 'کسی بھی مکمل کوئز میں 100% نمبر حاصل کریں۔', xp: 250, earned: false },
];

export default function RewardsClient({ data }) {
  const { lang } = useApp();
  const [filter, setFilter] = useState('All');
  const [activeBadge, setActiveBadge] = useState(null);

  const badges = BADGES.map((badge) => ({ ...badge, earned: Boolean(data?.earned?.[badge.id]) }));
  const stats = data?.stats || {};

  const earnedCount = badges.filter((b) => b.earned).length;
  const totalXp = badges.filter((b) => b.earned).reduce((sum, b) => sum + b.xp, 0);

  const filtered = badges.filter((b) => {
    if (filter === 'Earned') return b.earned;
    if (filter === 'Locked') return !b.earned;
    return true;
  });

  const CHIPS = [
    { value: 'All', label: `${lang === 'ur' ? 'سب' : 'All'} (${badges.length})` },
    { value: 'Earned', label: `${lang === 'ur' ? 'حاصل شدہ' : 'Earned'} (${earnedCount})` },
    { value: 'Locked', label: `${lang === 'ur' ? 'باقی' : 'Locked'} (${badges.length - earnedCount})` },
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">
          {lang === 'ur' ? 'کامیابیاں اور بیجز' : 'Student Milestones'}
        </span>
        <h1>{lang === 'ur' ? 'انعامات اور بیجز' : 'Rewards & Badges'}</h1>
        <p>
          {lang === 'ur'
            ? 'کوئزز حل کریں، اسباق مکمل کریں اور اسکول بیجز حاصل کریں۔'
            : 'Complete quizzes, finish modules, and keep your daily streak alive to unlock badges.'}
        </p>
      </div>

      <Card style={{ maxWidth: 680, margin: '0 auto 24px' }}>
        <div className="card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="icon-tile tile-amber" style={{ width: 52, height: 52 }}>
              <Icon name="flame" size={24} />
            </span>
            <div>
              <strong>{lang === 'ur' ? 'مجموعی پوائنٹس (XP)' : 'Learning XP Progress'}</strong>
              <p className="num">
                {totalXp} XP • {earnedCount} / {badges.length}{' '}
                {lang === 'ur' ? 'بیجز حاصل شدہ' : 'badges unlocked'}
              </p>
            </div>
          </div>
          <Link href="/quiz" className="btn btn-sm">
            {lang === 'ur' ? 'کوئز کھیلیں' : 'Earn More via Quiz'}
          </Link>
        </div>
        <ProgressBar
          value={Math.round((earnedCount / badges.length) * 100)}
          label={lang === 'ur' ? 'بیج کلیکشن' : 'Badge Collection'}
        />
        <div className="actions-row" style={{ marginTop: 14, flexWrap: 'wrap' }}>
          <Badge tone="amber">
            ⭐ {lang === 'ur' ? `${stats.stars || 0} ستارے` : `${stats.stars || 0} stars`}
          </Badge>
          <Badge tone="blue">
            {lang === 'ur' ? `بہترین کوئز ${stats.bestQuiz || 0}%` : `Best quiz ${stats.bestQuiz || 0}%`}
          </Badge>
          <Badge tone="green">
            {lang === 'ur' ? `${stats.streak || 0} دن تسلسل` : `${stats.streak || 0}-day streak`}
          </Badge>
          <Badge tone="purple">
            {lang === 'ur' ? `اوسط ${stats.average || 0}%` : `Average ${stats.average || 0}%`}
          </Badge>
        </div>
      </Card>

      <FilterChips
        items={CHIPS}
        active={filter}
        onSelect={setFilter}
        ariaLabel={lang === 'ur' ? 'بیج فلٹر' : 'Filter badges'}
      />

      <div className="grid grid-4">
        {filtered.map((b) => (
          <Card key={b.id} style={{ textAlign: 'center', opacity: b.earned ? 1 : 0.78 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <BadgeIllustration earned={b.earned} />
            </div>
            <h3>{lang === 'ur' ? b.titleUr : b.titleEn}</h3>
            <p style={{ fontSize: '0.84rem', margin: '4px 0 12px' }}>
              +{b.xp} XP
            </p>
            <div className="actions-row" style={{ justifyContent: 'center' }}>
              <Badge tone={b.earned ? 'green' : 'neutral'}>
                {b.earned
                  ? lang === 'ur' ? 'حاصل شدہ' : 'Earned'
                  : lang === 'ur' ? 'مقفل' : 'Locked'}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setActiveBadge(b)}>
                {lang === 'ur' ? 'تفصیل' : 'Details'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(activeBadge)}
        onClose={() => setActiveBadge(null)}
        title={activeBadge ? (lang === 'ur' ? activeBadge.titleUr : activeBadge.titleEn) : ''}
      >
        {activeBadge && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <BadgeIllustration earned={activeBadge.earned} />
            </div>
            <p style={{ marginBottom: 12 }}>
              {lang === 'ur' ? activeBadge.descUr : activeBadge.descEn}
            </p>
            <Badge tone={activeBadge.earned ? 'green' : 'amber'}>
              +{activeBadge.xp} XP •{' '}
              {activeBadge.earned
                ? lang === 'ur' ? 'مکمل' : 'Unlocked'
                : lang === 'ur' ? 'ان لاک کرنے کے لیے مکمل کریں' : 'In Progress'}
            </Badge>
          </div>
        )}
      </Modal>
    </div>
  );
}
