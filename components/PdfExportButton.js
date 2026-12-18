'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import { Button } from './ui';
import Icon from './Icons';
import { buildTableReportPdf } from '@/lib/pdf';

/**
 * Download any tabular portal dataset as a formatted PDF with wrapped cells,
 * repeated table headers on page breaks and school-branded footers.
 */
export default function PdfExportButton({
  title = 'Report',
  subtitle = '',
  filename,
  data = [],
  columns = [],
  label,
}) {
  const { lang, showToast } = useApp();
  const [generating, setGenerating] = useState(false);

  const generatePDF = () => {
    setGenerating(true);
    try {
      const safeColumns = (columns || [])
        .filter((col) => col && col.key)
        .map((col) => ({ key: col.key, label: col.label || col.key }));
      const doc = buildTableReportPdf({
        title,
        subtitle,
        columns: safeColumns,
        data: Array.isArray(data) ? data : [],
        lang,
      });
      doc.save(`${filename || 'brightpath-report'}.pdf`);
      showToast(
        lang === 'ur'
          ? 'پی ڈی ایف رپورٹ ڈاؤن لوڈ ہو گئی'
          : 'PDF report downloaded'
      );
    } catch {
      showToast(
        lang === 'ur'
          ? 'پی ڈی ایف تیار نہیں ہو سکی'
          : 'PDF could not be generated'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={generatePDF}
      disabled={generating}
    >
      {generating && <span className="spinner" aria-hidden="true" />}
      <Icon name="download" size={14} style={{ marginInlineEnd: 6 }} />
      {label || (lang === 'ur' ? 'پی ڈی ایف ڈاؤن لوڈ کریں' : 'Download PDF')}
    </Button>
  );
}
