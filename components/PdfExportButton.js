'use client';
import { useState } from 'react';
import jsPDF from 'jspdf';
import { useApp } from './AppProvider';
import { Button } from './ui';
import Icon from './Icons';

export default function PdfExportButton({ title, filename, data, columns }) {
  const { lang } = useApp();
  const [generating, setGenerating] = useState(false);

  const generatePDF = () => {
    setGenerating(true);
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 80);
    doc.text(title, 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
    
    // Build table data
    const tableData = data.map((row) => columns.map((col) => row[col.key] || ''));
    const headers = columns.map((col) => col.label);
    
    doc.autoTable({
      head: [headers],
      body: tableData,
      startY: 45,
      theme: 'grid',
      headStyles: { fillColor: [110, 76, 245] },
      alternateRowStyles: { fillColor: [245, 244, 250] },
    });
    
    doc.save(`${filename || 'brightpath-report'}.pdf`);
    setGenerating(false);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={generatePDF}
      disabled={generating}
    >
      {generating && <span className="spinner" aria-hidden="true" />}
      <Icon name="download" size={14} style={{ marginRight: 6 }} />
      {lang === 'ur' ? 'پڈی ایس ایف ڈاؤن لوڈ کریں' : 'Download PDF'}
    </Button>
  );
}
