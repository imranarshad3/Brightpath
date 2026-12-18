'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FormField, Input, Select } from './ui';
import { BULK_COLUMNS } from '@/lib/bulk';

const TYPE_LABELS = {
  students: { en: 'Students', ur: 'طلبہ' },
  staff: { en: 'Staff', ur: 'عملہ' },
  fees: { en: 'Fees / Invoices', ur: 'فیس / انوائسز' },
  attendance: { en: 'Attendance', ur: 'حاضری' },
  results: { en: 'Results', ur: 'نتائج' },
};

const ERROR_LABELS = {
  full_name_required: { en: 'Full name is required', ur: 'پورا نام درکار ہے' },
  invalid_email: { en: 'Invalid email', ur: 'ای میل درست نہیں' },
  invalid_section: { en: 'Invalid section', ur: 'سیکشن درست نہیں' },
  student_identifier_required: { en: 'Student email or ID is required', ur: 'طالب علم کی ای میل یا آئی ڈی درکار ہے' },
  invalid_amount: { en: 'Invalid amount', ur: 'رقم درست نہیں' },
  invalid_due_date: { en: 'Invalid due date', ur: 'تاریخ درست نہیں' },
  invalid_date: { en: 'Invalid date', ur: 'تاریخ درست نہیں' },
  invalid_status: { en: 'Invalid status', ur: 'حالت درست نہیں' },
  subject_required: { en: 'Subject is required', ur: 'مضمون درکار ہے' },
  invalid_total: { en: 'Invalid total marks', ur: 'کل نمبر درست نہیں' },
  invalid_marks: { en: 'Invalid marks', ur: 'نمبر درست نہیں' },
  marks_exceed_total: { en: 'Marks exceed total', ur: 'نمبر کل سے زیادہ ہیں' },
  invalid_grade: { en: 'Invalid grade', ur: 'گریڈ درست نہیں' },
  duplicate_email: { en: 'Duplicate email (skipped)', ur: 'ای میل پہلے سے موجود ہے (چھوڑ دیا گیا)' },
  duplicate_invoice: { en: 'Duplicate invoice (skipped)', ur: 'انوائس پہلے سے موجود ہے (چھوڑ دیا گیا)' },
  student_not_found: { en: 'Student not found', ur: 'طالب علم نہیں ملا' },
  student_not_in_your_classes: { en: 'Student is outside your classes', ur: 'طالب علم آپ کی جماعت سے باہر ہے' },
  insert_failed: { en: 'Insert failed', ur: 'اندراج ناکام' },
  upsert_failed: { en: 'Save failed', ur: 'محفوظ نہیں ہو سکا' },
  lookup_failed: { en: 'Lookup failed', ur: 'تلاش ناکام' },
  update_failed: { en: 'Update failed', ur: 'اپ ڈیٹ ناکام' },
};

function localizedError(code, ur) {
  const entry = ERROR_LABELS[code];
  if (!entry) return code;
  return ur ? entry.ur : entry.en;
}

export default function BulkCsvPanel({ types = ['students', 'staff', 'fees', 'attendance', 'results'] }) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const ur = lang === 'ur';
  const [type, setType] = useState(types[0] || 'attendance');
  const [csv, setCsv] = useState('');
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);

  const columns = useMemo(() => BULK_COLUMNS[type] || [], [type]);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setPreview(null);
    setResult(null);
    try {
      const text = await file.text();
      setCsv(text);
      setFileName(file.name);
    } catch {
      setError(ur ? 'فائل پڑھی نہیں جا سکی۔' : 'The file could not be read.');
    }
  };

  const downloadTemplate = () => {
    const header = columns.map((c) => c.label).join(',');
    const blob = new Blob([`${header}\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brightpath-${type}-template.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/bulk/${type}`, { cache: 'no-store' });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || 'export_failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `brightpath-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast(ur ? 'CSV ایکسپورٹ ڈاؤن لوڈ ہو گیا' : `${TYPE_LABELS[type]?.en || type} CSV exported`);
    } catch (err) {
      setError(
        ur
          ? `ایکسپورٹ نہیں ہو سکا (${err.message || 'خرابی'})۔`
          : `Export failed${err.message ? ` (${err.message})` : ''}.`
      );
    } finally {
      setBusy(false);
    }
  };

  const runImport = async (dryRun) => {
    if (!csv.trim()) {
      setError(ur ? 'پہلے CSV فائل منتخب کریں۔' : 'Choose a CSV file first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/bulk/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv, dryRun }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'import_failed');
      if (dryRun) {
        setPreview(payload);
        setResult(null);
      } else {
        setResult(payload);
        setPreview(null);
        showToast(
          ur
            ? `${payload.created || 0} ریکارڈز شامل، ${payload.updated || 0} اپ ڈیٹ`
            : `${payload.created || 0} created, ${payload.updated || 0} updated`
        );
        router.refresh();
      }
    } catch (err) {
      setError(
        ur
          ? `درآمد ناکام رہی (${err.message || 'خرابی'})۔`
          : `Import failed${err.message ? ` (${err.message})` : ''}.`
      );
    } finally {
      setBusy(false);
    }
  };

  const issues = [
    ...(preview?.invalid || []),
    ...(result?.invalid || []),
    ...(result?.skipped || []),
  ];

  return (
    <Card>
      <div className="card-head">
        <div>
          <h3>{ur ? 'بلک CSV آپریشنز' : 'Bulk CSV Operations'}</h3>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {ur
              ? 'ریکارڈز ایکسپورٹ کریں، سانچہ ڈاؤن لوڈ کریں اور فائل سے محفوظ طریقے سے درآمد کریں۔'
              : 'Export records, download a column template, preview validation, then import safely.'}
          </p>
        </div>
        <Badge tone="purple">CSV</Badge>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <FormField label={ur ? 'ریکارڈ کی قسم' : 'Record Type'} htmlFor="bulk-type">
          <Select id="bulk-type" value={type} onChange={(e) => { setType(e.target.value); setPreview(null); setResult(null); setError(''); }}>
            {types.map((t) => (
              <option key={t} value={t}>
                {ur ? TYPE_LABELS[t]?.ur || t : TYPE_LABELS[t]?.en || t}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField
          label={ur ? 'CSV فائل' : 'CSV File'}
          htmlFor="bulk-file"
          hint={fileName ? (ur ? `منتخب: ${fileName}` : `Selected: ${fileName}`) : undefined}
        >
          <Input id="bulk-file" type="file" accept=".csv,text/csv" onChange={onFile} />
        </FormField>
      </div>

      <div className="portal-soft" style={{ marginBottom: 16 }}>
        <p style={{ margin: '0 0 8px', fontSize: '0.85rem', fontWeight: 600 }}>
          {ur ? 'متوقع کالمز' : 'Expected columns'}
        </p>
        <div className="actions-row" style={{ flexWrap: 'wrap' }}>
          {columns.map((c) => (
            <Badge key={c.key} tone="neutral">
              {c.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="actions-row" style={{ flexWrap: 'wrap', marginBottom: 16 }}>
        <Button size="sm" onClick={exportCsv} disabled={busy}>
          {ur ? 'موجودہ ڈیٹا ایکسپورٹ کریں' : 'Export CSV'}
        </Button>
        <Button size="sm" variant="ghost" onClick={downloadTemplate} disabled={busy}>
          {ur ? 'خالی سانچہ ڈاؤن لوڈ کریں' : 'Download Template'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => runImport(true)} disabled={busy || !csv}>
          {ur ? 'جانچ کریں (خشک آزمائش)' : 'Validate / Preview'}
        </Button>
        <Button size="sm" onClick={() => runImport(false)} disabled={busy || !csv}>
          {busy ? (ur ? 'کارروائی جاری ہے…' : 'Working…') : ur ? 'درآمد کریں' : 'Import CSV'}
        </Button>
      </div>

      {error && (
        <p className="alert red" role="alert">
          {error}
        </p>
      )}

      {preview && (
        <div className="portal-soft" style={{ marginBottom: 16 }}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>{ur ? 'جانچ کا نتیجہ:' : 'Preview:'}</strong>{' '}
            {ur
              ? `${preview.total} قطاریں — ${preview.valid} درست`
              : `${preview.total} rows — ${preview.valid} valid`}
          </p>
          {preview.invalid?.length ? (
            <ul className="list-stack" style={{ margin: 0, paddingInlineStart: 18 }}>
              {preview.invalid.map((row) => (
                <li key={`p-${row.rowNumber}`}>
                  {ur ? 'قطار' : 'Row'} {row.rowNumber}: {(row.errors || []).map((code) => localizedError(code, ur)).join(', ')}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              {ur ? 'کوئی غلط قطار نہیں ملی۔' : 'No invalid rows found.'}
            </p>
          )}
        </div>
      )}

      {result && (
        <div className="portal-soft" style={{ marginBottom: 16 }}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>{ur ? 'درآمد مکمل:' : 'Import finished:'}</strong>{' '}
            {ur
              ? `${result.created || 0} شامل، ${result.updated || 0} اپ ڈیٹ، ${(result.skipped || []).length} چھوڑے گئے`
              : `${result.created || 0} created, ${result.updated || 0} updated, ${(result.skipped || []).length} skipped`}
          </p>
          {result.skipped?.length || result.invalid?.length ? (
            <ul className="list-stack" style={{ margin: 0, paddingInlineStart: 18 }}>
              {issues.map((row, idx) => (
                <li key={`r-${row.rowNumber}-${idx}`}>
                  {ur ? 'قطار' : 'Row'} {row.rowNumber}:{' '}
                  {Array.isArray(row.errors)
                    ? row.errors.map((code) => localizedError(code, ur)).join(', ')
                    : localizedError(row.error, ur)}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </Card>
  );
}
