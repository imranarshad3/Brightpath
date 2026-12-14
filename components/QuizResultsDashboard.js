'use client';
import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';
import { Card, Table, Badge, FilterChips } from './ui';
import Icon from './Icons';

export default function QuizResultsDashboard() {
  const { lang, tr, user } = useApp();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/quiz-attempts', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setAttempts(data.attempts || []);
        }
      } catch {
        // Ignore errors if API not available
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = filter === 'All' ? attempts : attempts.filter((a) => a.section === filter);

  const avgScore = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : 0;

  const sections = [
    { value: 'All', label: lang === 'ur' ? 'تمام سیکشنز' : 'All Sections' },
    { value: 'Primary', label: 'Primary' },
    { value: 'Middle', label: 'Middle' },
    { value: 'Secondary', label: 'Secondary' },
  ];

  const columns = [
    { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section' },
    { key: 'score', label: lang === 'ur' ? 'اسکور' : 'Score', numeric: true, render: (r) => <span className="num">{r.score}%</span> },
    { key: 'correct', label: lang === 'ur' ? 'درست' : 'Correct', numeric: true, render: (r) => `${r.correct}/${r.total_questions}` },
    { key: 'time_taken', label: lang === 'ur' ? 'وقت' : 'Time', numeric: true, render: (r) => `${Math.floor(r.time_taken / 60)}m ${r.time_taken % 60}s` },
    { key: 'created_at', label: lang === 'ur' ? 'تاریخ' : 'Date', render: (r) => new Date(r.created_at).toLocaleDateString() },
  ];

  return (
    <div className="quiz-dashboard-page">
      <div className="page-head">
        <h1>{lang === 'ur' ? 'کوئز نتائج ڈیش بورڈ' : 'Quiz Results Dashboard'}</h1>
        <p>{lang === 'ur' ? 'اپنے کوئز کے اسکور اور کارکردگی کا جائزہ لیں' : 'Review your quiz attempts and track progress over time'}</p>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-value">{attempts.length}</div>
          <div className="stat-label">{lang === 'ur' ? 'کل کوئز' : 'Total Attempts'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{avgScore}%</div>
          <div className="stat-label">{lang === 'ur' ? 'اوسط اسکور' : 'Average Score'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{user?.role === 'student' ? 'My' : 'All'} Attempts</div>
          <div className="stat-label">{lang === 'ur' ? ' efficient quizzes' : 'Completed Quizzes'}</div>
        </div>
      </div>

      <FilterChips items={sections} active={filter} onSelect={setFilter} ariaLabel="Filter by section" />

      <Card>
        <Table columns={columns} rows={filtered} />
      </Card>

      {filtered.length > 0 && (
        <div className="performance-chart">
          <h3>{lang === 'ur' ? 'کارکردگی کا رجحان' : 'Performance Trend'}</h3>
          <div className="chart-bars">
            {filtered.slice(-5).map((a, i) => (
              <div key={i} className="chart-bar-wrap">
                <div className="chart-bar" style={{ height: `${a.score}%` }} />
                <span className="chart-val">{a.score}%</span>
                <span className="chart-date">{new Date(a.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
