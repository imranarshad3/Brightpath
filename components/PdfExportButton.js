'use client';
import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { useApp } from './AppProvider';
import { Button } from './ui';
import Icon from './Icons';
import { formatDate } from '@/lib/format';

export default function PdfExportButton({ title = 'Report', filename, data = [], columns = [] }) {
  const { lang } = useApp();
  const [generating, setGenerating] = useState(false);

  const generatePDF = () => {
    setGenerating(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 16;
      const usableWidth = pageWidth - margin * 2;
      const colCount = Math.max(1, columns.length);
      const colWidth = usableWidth / colCount;

      doc.setFillColor(110, 76, 245);
      doc.rect(0, 0, pageWidth, 32, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text(String(title || 'BrightPath Report'), margin, 18);
      doc.setFontSize(10);
      doc.text(`${lang === 'ur' ? 'تاریخِ اجرا' : 'Generated on'}: ${formatDate(new Date(), lang)}`, margin, 26);

      let y = 44;
      doc.setFillColor(240, 238, 252);
      doc.rect(margin, y - 6, usableWidth, 9, 'F');
      doc.setTextColor(30, 27, 75);
      doc.setFontSize(10);
      columns.forEach((col, i) => {
        doc.text(String(col.label || col.key || ''), margin + i * colWidth + 2, y);
      });

      y += 9;
      data.forEach((row) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
        }
        columns.forEach((col, i) => {
          const raw = row?.[col.key];
          const text = raw == null ? '' : String(raw);
          doc.text(text.slice(0, 28), margin + i * colWidth + 2, y);
        });
        y += 8;
      });

      doc.save(`${filename || 'brightpath-report'}.pdf`);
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
      {lang === 'ur' ? 'پی ڈی ایف ڈاؤن لوڈ کریں' : 'Download PDF'}
    </Button>
  );
}
