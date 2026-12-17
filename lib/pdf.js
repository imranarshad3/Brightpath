import { jsPDF } from 'jspdf';
import { currentAcademicYear } from '@/lib/siteConfig';
import { formatDate } from '@/lib/format';

/**
 * Generate a student result card PDF.
 * Returns a Blob that can be downloaded or opened in a new tab.
 */
export function generateResultCardPdf({ student, results, school }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Header
  doc.setFillColor(110, 76, 245);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text(school?.name || 'BrightPath School', 20, 22);
  doc.setFontSize(12);
  doc.text(school?.campus || 'Lahore Campus', 20, 34);
  doc.text(school?.academicYear || currentAcademicYear(), pageWidth - 60, 34, { align: 'right' });

  // Student info
  doc.setTextColor(30, 30, 40);
  doc.setFontSize(14);
  doc.text('Student Result Card', 20, 60);
  doc.setFontSize(11);
  doc.text(`Name: ${student.name || 'N/A'}`, 20, 75);
  doc.text(`Class: ${student.className || 'N/A'}`, 20, 85);
  doc.text(`Section: ${student.section || 'N/A'}`, 20, 95);
  doc.text(`Term: ${results[0]?.term || 'Annual'}`, 20, 105);

  // Results table
  let y = 120;
  doc.setFillColor(240, 240, 245);
  doc.rect(20, y, pageWidth - 40, 8, 'F');
  doc.setTextColor(60, 60, 80);
  doc.setFontSize(10);
  doc.text('Subject', 25, y + 6);
  doc.text('Marks', pageWidth - 60, y + 6, { align: 'right' });
  doc.text('Grade', pageWidth - 30, y + 6, { align: 'right' });

  y += 12;
  let totalMarks = 0;
  let totalOutOf = 0;

  for (const r of results) {
    doc.setTextColor(30, 30, 40);
    doc.text(r.subject || 'N/A', 25, y);
    doc.text(`${r.marks || 0} / ${r.total || 100}`, pageWidth - 60, y, { align: 'right' });
    doc.text(r.grade || 'N/A', pageWidth - 30, y, { align: 'right' });
    totalMarks += r.marks || 0;
    totalOutOf += r.total || 100;
    y += 8;
  }

  // Summary
  const percentage = totalOutOf > 0 ? Math.round((totalMarks / totalOutOf) * 100) : 0;
  const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D';

  y += 10;
  doc.setFillColor(110, 76, 245);
  doc.rect(20, y, pageWidth - 40, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text('Total', 25, y + 7);
  doc.text(`${totalMarks} / ${totalOutOf}`, pageWidth - 80, y + 7, { align: 'right' });
  doc.text(`Percentage: ${percentage}%`, pageWidth - 30, y + 7, { align: 'right' });

  y += 18;
  doc.setFillColor(240, 240, 245);
  doc.rect(20, y, pageWidth - 40, 10, 'F');
  doc.setTextColor(30, 30, 40);
  doc.text('Grade', 25, y + 7);
  doc.text(grade, pageWidth - 30, y + 7, { align: 'right' });

  y += 25;
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 130);
  doc.text(`Generated on ${formatDate(new Date(), 'en')}`, 20, y);
  doc.text(`${school?.name || 'BrightPath School'} — ${school?.campus || 'Lahore Campus'}`, 20, y + 6);

  return doc.output('blob');
}

/**
 * Generate a fee receipt PDF.
 */
export function generateFeeReceiptPdf({ fee, student, payment }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(110, 76, 245);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('Fee Receipt', 20, 22);
  doc.setFontSize(12);
  doc.text(`Invoice: ${fee.invoiceNo || fee.id}`, 20, 34);
  doc.text(`Date: ${formatDate(new Date(), 'en')}`, pageWidth - 60, 34, { align: 'right' });

  doc.setTextColor(30, 30, 40);
  doc.setFontSize(11);
  let y = 60;
  doc.text(`Student: ${student.name || 'N/A'}`, 20, y);
  doc.text(`Class: ${student.className || 'N/A'}`, 20, y + 12);
  doc.text(`Amount: Rs. ${fee.amount?.toLocaleString() || '0'}`, 20, y + 24);
  doc.text(`Method: ${payment.method || 'Bank Transfer'}`, 20, y + 36);
  doc.text(`Status: Paid`, 20, y + 48);

  y += 70;
  doc.setFillColor(240, 240, 245);
  doc.rect(20, y, pageWidth - 40, 10, 'F');
  doc.setTextColor(110, 76, 245);
  doc.setFontSize(12);
  doc.text('Thank you for your payment!', 25, y + 7);

  return doc.output('blob');
}
