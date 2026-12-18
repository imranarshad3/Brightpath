'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import { Badge, Button, Card, ProgressBar, Table } from './ui';
import StatCard from './StatCard';
import { formatMoney } from '@/lib/format';

function pctText(value) {
  return value == null ? '—' : `${value}%`;
}

export default function AnalyticsPanel({ initialAnalytics = null }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/analytics', { cache: 'no-store' });
      if (!res.ok) throw new Error('load_failed');
      const payload = await res.json();
      setAnalytics(payload.analytics || null);
    } catch {
      setError(ur ? 'تجزیاتی ڈیٹا لوڈ نہیں ہو سکا۔' : 'Analytics could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  if (!analytics) {
    return (
      <Card>
        <div className="card-head">
          <h3>{ur ? 'کیمپس تجزیات' : 'Campus Analytics'}</h3>
          <Button size="sm" variant="ghost" onClick={refresh} disabled={loading}>
            {loading ? (ur ? 'لوڈ ہو رہا ہے…' : 'Loading…') : ur ? 'تجزیات لوڈ کریں' : 'Load Analytics'}
          </Button>
        </div>
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          {error || (ur ? 'تجزیات دستیاب نہیں ہیں۔' : 'Analytics data is not available yet.')}
        </p>
      </Card>
    );
  }

  const t = analytics.totals || {};
  const attendance = analytics.attendance || {};
  const results = analytics.results || {};
  const fees = analytics.fees || {};
  const homework = analytics.homework || {};
  const upcomingExams = analytics.upcomingExams || [];

  return (
    <div className="list-stack" style={{ gap: 20 }}>
      <Card>
        <div className="card-head">
          <div>
            <h3>{ur ? 'کیمپس تجزیات' : 'Campus Analytics'}</h3>
            <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
              {ur
                ? 'یہ اعداد و شمار اسکول کے اصل ڈیٹا بیس ریکارڈز سے شمار کیے گئے ہیں۔'
                : 'Computed live from recorded school tables — empty tables show dashes, never invented numbers.'}
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={refresh} disabled={loading}>
            {loading ? (ur ? 'لوڈ ہو رہا ہے…' : 'Refreshing…') : ur ? 'تازہ کریں' : 'Refresh'}
          </Button>
        </div>
        {error && (
          <p className="alert red" role="alert">
            {error}
          </p>
        )}
        <div className="stat-row">
          <StatCard
            label={ur ? 'طلبہ' : 'Students'}
            value={t.students ?? 0}
            delta={`${ur ? 'اساتذہ' : 'Teachers'}: ${t.teachers ?? 0}`}
            icon="users"
            tile="tile-purple"
          />
          <StatCard
            label={ur ? 'اوسط حاضری' : 'Attendance Average'}
            value={pctText(t.attendancePct)}
            delta={`${attendance.records ?? 0} ${ur ? 'ریکارڈز' : 'records'}`}
            icon="checkCircle"
            tile="tile-green"
          />
          <StatCard
            label={ur ? 'تعلیمی اوسط' : 'Average Score'}
            value={pctText(t.averageScore)}
            delta={`${results.records ?? 0} ${ur ? 'نتائج' : 'results'}`}
            icon="chart"
            tile="tile-blue"
          />
          <StatCard
            label={ur ? 'فیس وصولی' : 'Fee Collection'}
            value={pctText(t.collectionRate)}
            delta={`${formatMoney(t.collected ?? 0, lang)} / ${formatMoney(t.billed ?? 0, lang)}`}
            icon="wallet"
            tile="tile-amber"
          />
        </div>
      </Card>

      <div className="split-2">
        <Card>
          <h3 style={{ marginBottom: 14 }}>{ur ? 'سیکشن کے لحاظ سے حاضری' : 'Attendance by Section'}</h3>
          {(attendance.bySection || []).every((row) => row.pct == null) ? (
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              {ur ? 'ابھی حاضری کا کوئی ریکارڈ موجود نہیں۔' : 'No attendance records yet.'}
            </p>
          ) : (
            <div className="list-stack">
              {(attendance.bySection || []).map((row) => (
                <div key={row.section}>
                  {row.pct == null ? (
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {row.section} — {ur ? 'ریکارڈ نہیں' : 'no records'}
                    </p>
                  ) : (
                    <ProgressBar
                      value={row.pct}
                      label={`${row.section} (${row.records} ${ur ? 'ریکارڈز' : 'records'})`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 style={{ marginBottom: 14 }}>{ur ? 'سیکشن کے لحاظ سے تعلیمی اوسط' : 'Average Score by Section'}</h3>
          {(results.bySection || []).every((row) => row.average == null) ? (
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              {ur ? 'ابھی نتائج کا کوئی ریکارڈ موجود نہیں۔' : 'No results recorded yet.'}
            </p>
          ) : (
            <div className="list-stack">
              {(results.bySection || []).map((row) => (
                <div key={row.section}>
                  {row.average == null ? (
                    <p style={{ color: 'var(--muted)', margin: 0 }}>
                      {row.section} — {ur ? 'ریکارڈ نہیں' : 'no records'}
                    </p>
                  ) : (
                    <ProgressBar
                      value={row.average}
                      label={`${row.section} (${row.records} ${ur ? 'نتائج' : 'results'})`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="split-2">
        <Card>
          <h3 style={{ marginBottom: 14 }}>{ur ? 'مضمون وار کارکردگی' : 'Subject Performance'}</h3>
          {(results.subjects || []).length ? (
            <Table
              columns={[
                { key: 'subject', label: ur ? 'مضمون' : 'Subject' },
                { key: 'records', label: ur ? 'نتائج' : 'Records', numeric: true },
                {
                  key: 'average',
                  label: ur ? 'اوسط' : 'Average',
                  numeric: true,
                  render: (r) => <span className="num">{pctText(r.average)}</span>,
                },
              ]}
              rows={results.subjects}
              keyField="subject"
            />
          ) : (
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              {ur ? 'ابھی کوئی مضمون وار نتیجہ درج نہیں۔' : 'No subject results recorded yet.'}
            </p>
          )}
        </Card>

        <Card>
          <h3 style={{ marginBottom: 14 }}>{ur ? 'فیس وصولی کا خلاصہ' : 'Fee Collection Summary'}</h3>
          <div className="list-stack">
            <div className="row-item">
              <span>{ur ? 'کل بلنگ' : 'Total Billed'}</span>
              <strong className="num">{formatMoney(fees.billed ?? 0, lang)}</strong>
            </div>
            <div className="row-item">
              <span>{ur ? 'وصول شدہ' : 'Collected'}</span>
              <strong className="num">{formatMoney(fees.collected ?? 0, lang)}</strong>
            </div>
            <div className="row-item">
              <span>{ur ? 'واجب الادا' : 'Outstanding'}</span>
              <strong className="num">{formatMoney(fees.outstanding ?? 0, lang)}</strong>
            </div>
            <div className="row-item">
              <span>{ur ? 'تاخیر شدہ چالان' : 'Overdue Invoices'}</span>
              <Badge tone={fees.overdueInvoices ? 'red' : 'green'}>{fees.overdueInvoices ?? 0}</Badge>
            </div>
            <div className="row-item">
              <span>{ur ? 'ہوم ورک مکمل' : 'Homework Completion'}</span>
              <Badge tone={homework.completionRate == null ? 'amber' : 'purple'}>
                {pctText(homework.completionRate)}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h3 style={{ marginBottom: 14 }}>{ur ? 'آنے والے امتحانات' : 'Upcoming Exams'}</h3>
        {upcomingExams.length ? (
          <Table
            columns={[
              { key: 'examDate', label: ur ? 'تاریخ' : 'Date' },
              {
                key: 'examName',
                label: ur ? 'امتحان' : 'Exam',
                render: (r) => (ur ? r.examName?.ur || r.examName?.en : r.examName?.en || r.examName?.ur),
              },
              {
                key: 'subject',
                label: ur ? 'مضمون' : 'Subject',
                render: (r) => (ur ? r.subject?.ur || r.subject?.en : r.subject?.en || r.subject?.ur),
              },
              { key: 'section', label: ur ? 'سیکشن' : 'Section' },
              {
                key: 'time',
                label: ur ? 'وقت' : 'Time',
                render: (r) => (r.startTime ? `${r.startTime}${r.endTime ? ` – ${r.endTime}` : ''}` : '—'),
              },
            ]}
            rows={upcomingExams}
          />
        ) : (
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            {ur ? 'کوئی آنے والا امتحان شیڈول نہیں۔' : 'No upcoming exams scheduled.'}
          </p>
        )}
      </Card>
    </div>
  );
}
