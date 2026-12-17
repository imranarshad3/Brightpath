'use client';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import { Button, Card, FilterChips, Table } from '../../components/ui';
import { TIMETABLE_DAYS } from '@/lib/schoolData';
import { sectionLabel } from '@/lib/format';

export default function TimetableClient({ data }) {
  const { lang, tr } = useApp();
  const ur = lang === 'ur';
  const [view, setView] = useState(data?.defaultView || '');

  const live = data?.timetables || {};
  const viewLabel = (value, t) => {
    if (value === 'Teacher') {
      const name = String(t.label || '').replace(/ — schedule$/, '');
      if (!ur) return t.label;
      return name && name !== 'Staff schedule' ? `${name} — شیڈول` : 'اساتذہ کا شیڈول';
    }
    return t.className ? `${sectionLabel(value, lang)} (${t.className})` : sectionLabel(value, lang);
  };
  const views = Object.entries(live).map(([value, t]) => ({ value, label: viewLabel(value, t) }));
  const activeView = views.some((v) => v.value === view) ? view : views[0]?.value;
  const rows = (live[activeView]?.rows || []).map((row) => ({ id: row.time, cells: row.cells }));
  const columns = [
    { key: 'id', label: ur ? 'وقت' : 'Time', render: (r) => <strong className="num">{r.id}</strong> },
    ...TIMETABLE_DAYS.map((d, i) => ({
      key: `d${i}`,
      label: tr(d),
      render: (r) => r.cells[i] || <span className="tt-free">{ur ? 'فارغ' : 'Free'}</span>,
    })),
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <h1>{ur ? 'ہفتہ وار ٹائم ٹیبل' : 'Weekly Timetable'}</h1>
        <p>{ur ? 'پیر تا جمعہ، ہر پیریڈ 45 منٹ۔ وقفہ 10:15 تا 10:45۔' : 'Monday to Friday, 45-minute periods. Break 10:15 – 10:45.'}</p>
      </div>

      <div className="no-print">
        <FilterChips items={views} active={activeView} onSelect={setView} ariaLabel={ur ? 'ٹائم ٹیبل منتخب کریں' : 'Choose timetable'} />
      </div>

      <Card className="tt-card">
        <div className="card-head">
          <h3>{views.find((v) => v.value === activeView)?.label || (ur ? 'ٹائم ٹیبل' : 'Timetable')}</h3>
          <Button variant="ghost" size="sm" className="no-print" onClick={() => window.print()}>
            {ur ? 'پرنٹ کریں' : 'Print'}
          </Button>
        </div>
        {rows.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            {ur ? 'اس شیڈول کے لیے ابھی کوئی پیریڈ درج نہیں۔' : 'No periods have been scheduled for this view yet.'}
          </p>
        ) : (
          <Table columns={columns} rows={rows} />
        )}
      </Card>
    </div>
  );
}
