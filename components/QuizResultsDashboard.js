'use client';
import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';
import { Button, Card, EmptyState, FilterChips, Table } from './ui';
import { formatDate, sectionShortLabel } from '@/lib/format';

export default function QuizResultsDashboard() {
  const { lang, tr } = useApp();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) {
        setLoading(true);
        setLoadError(false);
      }
      try {
        const res = await fetch('/api/quiz-attempts', { cache: 'no-store' });
        if (!res.ok) throw new Error('load failed');
        const data = await res.json();
        if (!cancelled) setAttempts(Array.isArray(data.attempts) ? data.attempts : []);
      } catch {
        if (!cancelled) {
          setAttempts([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filtered = filter === 'All' ? attempts : attempts.filter((a) => a.section === filter);

  const avgScore = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : null;
  const bestScore = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;

  const sections = [
    { value: 'All', label: lang === 'ur' ? 'تمام سیکشنز' : 'All Sections' },
    { value: 'Primary', label: lang === 'ur' ? 'پرائمری' : 'Primary' },
    { value: 'Middle', label: lang === 'ur' ? 'مڈل' : 'Middle' },
    { value: 'Secondary', label: lang === 'ur' ? 'سیکنڈری' : 'Secondary' },
  ];

  const columns = [
    { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.section, lang) },
    { key: 'score', label: lang === 'ur' ? 'اسکور' : 'Score', numeric: true, render: (r) => <span className="num">{r.score}%</span> },
    { key: 'correct', label: lang === 'ur' ? 'درست' : 'Correct', numeric: true, render: (r) => `${r.correct}/${r.total_questions}` },
    { key: 'time_taken', label: lang === 'ur' ? 'وقت' : 'Time', numeric: true, render: (r) => `${Math.floor(r.time_taken / 60)}m ${r.time_taken % 60}s` },
    { key: 'created_at', label: lang === 'ur' ? 'تاریخ' : 'Date', render: (r) => formatDate(r.created_at, lang) },
  ];

  return (
    <div className="quiz-dashboard-page">
      <div className="page-head">
        <h1>{lang === 'ur' ? 'کوئز نتائج ڈیش بورڈ' : 'Quiz Results Dashboard'}</h1>
        <p>{lang === 'ur' ? 'اپنے کوئز کے اسکور اور کارکردگی کا جائزہ لیں' : 'Review your quiz attempts and track progress over time'}</p>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-value num">{attempts.length}</div>
          <div className="stat-label">{lang === 'ur' ? 'کل کوششیں' : 'Total Attempts'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value num">{avgScore == null ? '—' : `${avgScore}%`}</div>
          <div className="stat-label">{lang === 'ur' ? 'اوسط اسکور' : 'Average Score'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value num">{bestScore == null ? '—' : `${bestScore}%`}</div>
          <div className="stat-label">{lang === 'ur' ? 'بہترین اسکور' : 'Best Score'}</div>
        </div>
      </div>

      <FilterChips items={sections} active={filter} onSelect={setFilter} ariaLabel={lang === 'ur' ? 'سیکشن کے مطابق فلٹر' : 'Filter by section'} />

      <Card>
        {loading ? (
          <p role="status" style={{ color: 'var(--muted)', margin: 0 }}>
            {lang === 'ur' ? 'کوششیں لوڈ ہو رہی ہیں…' : 'Loading your quiz attempts…'}
          </p>
        ) : loadError ? (
          <div role="status">
            <p style={{ color: 'var(--muted)', marginTop: 0 }}>
              {lang === 'ur'
                ? 'کوئز کی کوششیں لوڈ نہیں ہو سکیں۔ براہ کرم دوبارہ کوشش کریں۔'
                : 'Quiz attempts could not be loaded. Please try again.'}
            </p>
            <Button variant="ghost" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              {lang === 'ur' ? 'دوبارہ کوشش' : 'Retry'}
            </Button>
          </div>
        ) : (
          <Table
            columns={columns}
            rows={filtered}
            emptyState={
              <EmptyState
                title={
                  attempts.length === 0
                    ? lang === 'ur' ? 'ابھی کوئی کوشش نہیں کی گئی' : 'No quiz attempts yet'
                    : lang === 'ur' ? 'اس سیکشن میں کوئی کوشش نہیں' : 'No attempts in this section'
                }
                description={
                  attempts.length === 0
                    ? lang === 'ur'
                      ? 'کوئز مکمل کرنے کے بعد آپ کا اسکور یہاں محفوظ نظر آئے گا۔'
                      : 'Complete a quiz above and your saved score will appear here.'
                    : lang === 'ur'
                      ? 'اس سیکشن کا انتخاب تبدیل کریں۔'
                      : 'Try selecting a different section.'
                }
              />
            }
          />
        )}
      </Card>

      {!loading && !loadError && filtered.length > 0 && (
        <div className="performance-chart">
          <h3>{lang === 'ur' ? 'کارکردگی کا رجحان' : 'Performance Trend'}</h3>
          <div className="chart-bars">
            {filtered.slice(-5).map((a, i) => (
              <div key={i} className="chart-bar-wrap">
                <div className="chart-bar" style={{ height: `${a.score}%` }} />
                <span className="chart-val">{a.score}%</span>
                <span className="chart-date">{formatDate(a.created_at, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
