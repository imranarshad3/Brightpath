'use client';
import { useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Badge, Button, Card, FilterChips, Modal, Table } from '../../components/ui';
import PdfExportButton from '../../components/PdfExportButton';
import { generateResultCardPdf } from '@/lib/pdf';
import { termLabel } from '@/lib/format';

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugify(value) {
  return String(value || 'student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'student';
}

export default function ResultsClient({ initialResults = [], canFilter = true }) {
  const { lang, showToast } = useApp();
  const results = initialResults;
  const [studentFilter, setStudentFilter] = useState('All');
  const [reportOpen, setReportOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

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

  // One report card per student: group the gradebook rows so each PDF carries
  // that student's full subject list rather than a single subject line.
  const groups = useMemo(() => {
    const map = new Map();
    for (const row of results) {
      const key = row.studentId || row.studentName;
      if (!map.has(key)) {
        map.set(key, {
          key,
          student: {
            id: row.studentId || null,
            name: row.studentName,
            className: row.className,
            section: row.section,
          },
          results: [],
        });
      }
      map.get(key).results.push(row);
    }
    return [...map.values()].sort((a, b) =>
      String(a.student.name).localeCompare(String(b.student.name))
    );
  }, [results]);

  const groupsByKey = useMemo(
    () => new Map(groups.map((group) => [group.key, group])),
    [groups]
  );

  const visibleGroups = useMemo(() => {
    const keys = new Set(rows.map((r) => r.studentId || r.studentName));
    return groups.filter((group) => keys.has(group.key));
  }, [groups, rows]);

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
    {
      key: 'report',
      label: lang === 'ur' ? 'رپورٹ کارڈ' : 'Report Card',
      render: (r) => {
        const group = groupsByKey.get(r.studentId || r.studentName);
        if (!group) return null;
        return (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => downloadReportCard(group)}
            title={lang === 'ur' ? 'برانڈڈ رپورٹ کارڈ پی ڈی ایف' : 'Download branded report card PDF'}
          >
            <Icon name="download" size={14} />
            PDF
          </Button>
        );
      },
    },
  ];

  function downloadReportCard(group) {
    if (!group) return;
    try {
      const blob = generateResultCardPdf({
        student: group.student,
        results: group.results,
        lang,
      });
      saveBlob(blob, `${slugify(group.student.name)}-report-card.pdf`);
      showToast(
        lang === 'ur'
          ? `${group.student.name} کا رپورٹ کارڈ ڈاؤن لوڈ ہو گیا`
          : `Report card downloaded for ${group.student.name}`
      );
    } catch {
      showToast(
        lang === 'ur' ? 'رپورٹ کارڈ تیار نہیں ہو سکا' : 'Report card could not be generated'
      );
    }
  }

  async function downloadAllReportCards() {
    if (!visibleGroups.length) return;
    setDownloading(true);
    try {
      for (const group of visibleGroups) {
        const blob = generateResultCardPdf({
          student: group.student,
          results: group.results,
          lang,
        });
        saveBlob(blob, `${slugify(group.student.name)}-report-card.pdf`);
        // Give the browser a moment between downloads so it does not drop the
        // queued files when many report cards are generated at once.
        await new Promise((resolve) => setTimeout(resolve, 180));
      }
      showToast(
        lang === 'ur'
          ? `${visibleGroups.length} رپورٹ کارڈز ڈاؤن لوڈ ہو گئے`
          : `${visibleGroups.length} report card${visibleGroups.length === 1 ? '' : 's'} downloaded`
      );
    } catch {
      showToast(
        lang === 'ur' ? 'رپورٹ کارڈز تیار نہیں ہو سکے' : 'Report cards could not be generated'
      );
    } finally {
      setDownloading(false);
    }
  }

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
            <Button
              variant="ghost"
              size="sm"
              onClick={downloadAllReportCards}
              disabled={downloading || !visibleGroups.length}
            >
              <Icon name="download" size={16} />
              {downloading
                ? lang === 'ur' ? 'تیار ہو رہے ہیں…' : 'Generating…'
                : lang === 'ur' ? 'تمام رپورٹ کارڈز' : 'All Report Cards'}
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
          {visibleGroups.map((group) => (
            <div key={group.key} style={{ marginTop: 12 }}>
              <div className="receipt-row">
                <span>
                  {group.student.name} — {group.student.className}
                </span>
                <strong className="num">
                  {group.results.length} {lang === 'ur' ? 'مضامین' : 'subjects'}
                </strong>
              </div>
              {group.results.map((r) => (
                <div key={r.id} className="receipt-row">
                  <span>{r.subject}</span>
                  <strong className="num">
                    {r.marks}/{r.total} ({r.grade})
                  </strong>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="actions-row no-print" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <Button variant="ghost" onClick={() => window.print()}>
            {lang === 'ur' ? 'پرنٹ کریں' : 'Print'}
          </Button>
          <Button onClick={downloadAllReportCards} disabled={downloading}>
            <Icon name="download" size={16} />
            {downloading
              ? lang === 'ur' ? 'تیار ہو رہے ہیں…' : 'Generating…'
              : lang === 'ur' ? 'رپورٹ کارڈز ڈاؤن لوڈ' : 'Download Report Cards'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
