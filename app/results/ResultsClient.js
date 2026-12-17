'use client';
import { useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Badge, Button, Card, FilterChips, Modal, Table } from '../../components/ui';
import PdfExportButton from '../../components/PdfExportButton';
import { termLabel } from '@/lib/format';

export default function ResultsClient({ initialResults = [], canFilter = true }) {
  const { lang, showToast } = useApp();
  const results = initialResults;
  const [studentFilter, setStudentFilter] = useState('All');
  const [reportOpen, setReportOpen] = useState(false);

  const studentNames = useMemo(() => {
    const unique = Array.from(new Set(results.map((r) => r.studentName)));
    return [
      { value: 'All', label: lang === 'ur' ? 'تمام طلبہ' : 'All Students' },
      ...unique.map((n) => ({ value: n, label: n })),
    ];
  }, [results, lang]);

  const rows = useMemo(() => {
    if (studentFilter === 'All') return results;
    return results.filter((r) => r.studentName === studentFilter);
  }, [results, studentFilter]);

  const avg = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + (r.marks / r.total) * 100, 0) / rows.length)
    : 0;

  const columns = [
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'subject', label: lang === 'ur' ? 'مضمون' : 'Subject' },
    { key: 'term', label: lang === 'ur' ? 'ٹرم' : 'Term', render: (r) => termLabel(r.term, lang) },
    {
      key: 'marks',
      label: lang === 'ur' ? 'نمبر' : 'Marks',
      numeric: true,
      render: (r) => (
        <span className="num">
          {r.marks} / {r.total}
        </span>
      ),
    },
    {
      key: 'grade',
      label: lang === 'ur' ? 'گریڈ' : 'Grade',
      render: (r) => <Badge tone={r.marks >= 90 ? 'green' : 'purple'}>{r.grade}</Badge>,
    },
  ];

  const downloadSummaryText = () => {
    const lines = [
      'BRIGHTPATH SCHOOL & LMS — PROGRESS REPORT',
      `Filter: ${studentFilter} | Average: ${avg}%`,
      '--------------------------------------------------',
      ...rows.map((r) => `${r.studentName} (${r.className}) | ${r.subject}: ${r.marks}/${r.total} [${r.grade}]`),
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brightpath-result-${studentFilter.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === 'ur' ? 'نتیجہ کارڈ ڈاؤن لوڈ ہو گیا!' : 'Result summary downloaded!');
  };

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{lang === 'ur' ? 'امتحانی نتائج' : 'Academic Records'}</span>
        <h1>{lang === 'ur' ? 'امتحانی رزلٹ کارڈ' : 'Exam Results'}</h1>
        <p>
          {lang === 'ur'
            ? 'پرائمری، مڈل اور سیکنڈری امتحانات کے تازہ ترین نمبرز اور گریڈز۔'
            : 'Recorded term marks from the school gradebook across Primary, Middle, and Secondary.'}
        </p>
      </div>

      {canFilter && studentNames.length > 2 && (
        <FilterChips
          items={studentNames}
          active={studentFilter}
          onSelect={setStudentFilter}
          ariaLabel={lang === 'ur' ? 'طالب علم منتخب کریں' : 'Filter by student'}
        />
      )}

      <Card style={{ maxWidth: 880, margin: '0 auto' }}>
        <div className="card-head">
          <div>
            <h3>
              {studentFilter === 'All'
                ? lang === 'ur' ? 'مجموعی امتحانی ریکارڈ' : 'All Term Results'
                : `${studentFilter} — ${rows[0]?.className || ''}`}
            </h3>
            <p className="num">
              {lang === 'ur' ? 'اوسط فیصد: ' : 'Overall Average: '}
              <strong>{avg}%</strong> ({rows.length}{' '}
              {lang === 'ur' ? 'مضامین' : 'records'})
            </p>
          </div>
          <div className="actions-row no-print">
            <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
              <Icon name="fileText" size={16} />
              {lang === 'ur' ? 'رپورٹ دیکھیں / پرنٹ' : 'Preview & Print'}
            </Button>
            <PdfExportButton
              title={`BrightPath Result Card — ${studentFilter}`}
              filename={`brightpath-result-${studentFilter.toLowerCase().replace(/\s+/g, '-')}`}
              data={rows}
              columns={columns}
            />
          </div>
        </div>

        <Table columns={columns} rows={rows} />
      </Card>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={lang === 'ur' ? 'رزلٹ کارڈ' : 'Progress Report'}
      >
        <div className="receipt-box">
          <div className="card-head">
            <strong>BrightPath School & LMS</strong>
            <Badge tone="green">{avg}% {lang === 'ur' ? 'اوسط' : 'Avg'}</Badge>
          </div>
          {rows.map((r) => (
            <div key={r.id} className="receipt-row">
              <span>
                {r.studentName} — {r.subject}
              </span>
              <strong className="num">
                {r.marks}/{r.total} ({r.grade})
              </strong>
            </div>
          ))}
        </div>
        <div className="actions-row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <Button variant="ghost" onClick={() => window.print()}>
            {lang === 'ur' ? 'پرنٹ کریں' : 'Print'}
          </Button>
          <Button onClick={downloadSummaryText}>
            <Icon name="download" size={16} />
            {lang === 'ur' ? 'فائل ڈاؤن لوڈ' : 'Download .TXT'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
