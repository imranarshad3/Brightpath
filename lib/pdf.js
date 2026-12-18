import { jsPDF } from 'jspdf';
import { currentAcademicYear, schoolDisplayName, schoolContactLines } from '@/lib/siteConfig';
import { formatDate } from '@/lib/format';

const PALETTE = {
  primary: [110, 76, 245],
  ink: [30, 27, 55],
  muted: [100, 105, 125],
  soft: [240, 238, 252],
  white: [255, 255, 255],
  line: [210, 210, 222],
};

const PAGE_MARGIN = 18;
const FOOTER_HEIGHT = 14;

function pageWidth(doc) {
  return doc.internal.pageSize.getWidth();
}

function pageHeight(doc) {
  return doc.internal.pageSize.getHeight();
}

function call(doc, fn, ...args) {
  if (typeof doc[fn] === 'function') {
    try {
      doc[fn](...args);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

function textLines(doc, value, maxWidth) {
  const raw = String(value ?? '');
  if (!raw) return [''];
  if (typeof doc.splitTextToSize === 'function') {
    try {
      const lines = doc.splitTextToSize(raw, maxWidth);
      return Array.isArray(lines) && lines.length ? lines : [raw];
    } catch {
      // fall through
    }
  }
  const maxChars = Math.max(8, Math.floor(maxWidth / 2.1));
  const out = [];
  let remaining = raw;
  while (remaining.length > maxChars) {
    const cut = remaining.lastIndexOf(' ', maxChars);
    const idx = cut > maxChars * 0.5 ? cut : maxChars;
    out.push(remaining.slice(0, idx));
    remaining = remaining.slice(idx).trimStart();
  }
  if (remaining || !out.length) out.push(remaining);
  return out;
}

function centeredTextWidth(doc, text, size) {
  if (typeof doc.getTextWidth === 'function') {
    call(doc, 'setFontSize', size);
    try {
      return doc.getTextWidth(String(text));
    } catch {
      // fall through
    }
  }
  return String(text).length * size * 0.5;
}

function drawHeader(doc, { title, subtitle = '', meta = '', schoolName = schoolDisplayName() }) {
  const w = pageWidth(doc);
  call(doc, 'setFillColor', ...PALETTE.primary);
  call(doc, 'rect', 0, 0, w, 38, 'F');
  call(doc, 'setTextColor', ...PALETTE.white);
  call(doc, 'setFont', 'helvetica', 'bold');
  call(doc, 'setFontSize', 18);
  call(doc, 'text', String(schoolName), PAGE_MARGIN, 16);
  call(doc, 'setFontSize', 10);
  const contact = schoolContactLines().join('  ·  ');
  call(doc, 'text', contact || String(subtitle || ''), PAGE_MARGIN, 25);
  if (meta) {
    call(doc, 'text', String(meta), w - PAGE_MARGIN, 16, { align: 'right' });
  }
  if (title) {
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setFontSize', 13);
    call(doc, 'setTextColor', ...PALETTE.ink);
    call(doc, 'text', String(title), PAGE_MARGIN, 52);
  }
}

function ensureSpace(doc, y, needed, headerRenderer, context) {
  const bottom = pageHeight(doc) - PAGE_MARGIN - FOOTER_HEIGHT;
  if (y + needed <= bottom) return y;
  doc.addPage();
  if (headerRenderer) headerRenderer();
  return 58;
}

function drawTable(doc, { columns, rows, startY, headerRenderer, context }) {
  const w = pageWidth(doc);
  const usable = w - PAGE_MARGIN * 2;
  const colCount = Math.max(1, columns.length);
  const defaultWidth = usable / colCount;
  const widths = columns.map((col) => col.width || defaultWidth);
  const totalWidth = widths.reduce((sum, v) => sum + v, 0) || usable;
  const scale = usable / totalWidth;
  const scaled = widths.map((v) => v * scale);
  const rowHeight = 9;
  let y = startY;

  const renderHead = () => {
    call(doc, 'setFillColor', ...PALETTE.soft);
    call(doc, 'rect', PAGE_MARGIN, y - 6, usable, rowHeight + 1, 'F');
    call(doc, 'setTextColor', ...PALETTE.ink);
    call(doc, 'setFont', 'helvetica', 'bold');
    call(doc, 'setFontSize', 9);
    let x = PAGE_MARGIN;
    columns.forEach((col, i) => {
      const label = textLines(doc, col.label || col.key || '', Math.max(10, scaled[i] - 4))[0];
      call(doc, 'text', label, x + 2, y);
      x += scaled[i];
    });
    y += rowHeight;
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setTextColor', ...PALETTE.ink);
  };

  renderHead();

  for (const row of rows) {
    const cells = columns.map((col) => {
      const raw = typeof col.render === 'function' ? col.render(row) : row?.[col.key];
      if (raw === null || raw === undefined) return '';
      if (typeof raw === 'object') return String(raw.label ?? raw.text ?? '');
      return String(raw);
    });
    const wrapped = cells.map((cell, i) => textLines(doc, cell, Math.max(10, scaled[i] - 4)));
    const maxLines = Math.max(1, ...wrapped.map((l) => l.length));
    const height = Math.max(rowHeight, maxLines * 4.5 + 3);

    if (y + height > pageHeight(doc) - PAGE_MARGIN - FOOTER_HEIGHT) {
      doc.addPage();
      if (headerRenderer) headerRenderer();
      y = 58;
      renderHead();
    }

    call(doc, 'setFontSize', 8.5);
    let x = PAGE_MARGIN;
    wrapped.forEach((lines, i) => {
      lines.forEach((line, lineIdx) => {
        call(doc, 'text', line, x + 2, y + lineIdx * 4.5);
      });
      x += scaled[i];
    });
    y += height;
    call(doc, 'setDrawColor', ...PALETTE.line);
    call(doc, 'setLineWidth', 0.15);
    call(doc, 'line', PAGE_MARGIN, y - 3.5, w - PAGE_MARGIN, y - 3.5);
  }

  return y;
}

function addFooters(doc, { lang = 'en' } = {}) {
  const total = typeof doc.getNumberOfPages === 'function' ? doc.getNumberOfPages() : 1;
  const w = pageWidth(doc);
  const h = pageHeight(doc);
  for (let i = 1; i <= total; i += 1) {
    if (typeof doc.setPage === 'function') doc.setPage(i);
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setFontSize', 8);
    call(doc, 'setTextColor', ...PALETTE.muted);
    const generated = `${lang === 'ur' ? 'Generated' : 'Generated on'} ${formatDate(new Date(), lang)}`;
    call(doc, 'text', `${schoolDisplayName()} — ${generated}`, PAGE_MARGIN, h - 8);
    call(doc, 'text', `Page ${i} / ${total}`, w - PAGE_MARGIN, h - 8, { align: 'right' });
  }
}

function gradeForPercentage(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'E';
}

/**
 * Generate a student result card / report card PDF.
 * Returns a Blob that can be downloaded or opened in a new tab.
 */
export function generateResultCardPdf({ student, results = [], school = {}, lang = 'en', attendancePct = null }) {
  const doc = new jsPDF();
  const schoolName = school?.name || schoolDisplayName();
  const campus = school?.campus || '';
  const meta = `${school?.academicYear || currentAcademicYear()}${campus ? ` · ${campus}` : ''}`;
  const renderHeader = () =>
    drawHeader(doc, {
      title: 'Student Result Card',
      subtitle: campus,
      meta,
      schoolName,
    });

  renderHeader();

  const w = pageWidth(doc);
  const infoTop = 62;
  const rows = Array.isArray(results) ? results : [];
  const totalMarks = rows.reduce((sum, r) => sum + (Number(r.marks) || 0), 0);
  const totalOutOf = rows.reduce((sum, r) => sum + (Number(r.total) || 100), 0);
  const percentage = totalOutOf > 0 ? Math.round((totalMarks / totalOutOf) * 100) : 0;
  const grade = rows.length
    ? gradeForPercentage(percentage)
    : '—';

  call(doc, 'setTextColor', ...PALETTE.ink);
  call(doc, 'setFont', 'helvetica', 'bold');
  call(doc, 'setFontSize', 11);
  call(doc, 'text', `Name: ${student?.name || 'N/A'}`, PAGE_MARGIN, infoTop);
  call(doc, 'text', `Class: ${student?.className || 'N/A'}`, PAGE_MARGIN, infoTop + 9);
  call(doc, 'text', `Section: ${student?.section || 'N/A'}`, PAGE_MARGIN, infoTop + 18);
  call(doc, 'text', `Term / Exam: ${rows[0]?.term || rows[0]?.exam || 'Annual'}`, w - PAGE_MARGIN, infoTop, { align: 'right' });
  if (attendancePct !== null && attendancePct !== undefined) {
    call(doc, 'text', `Attendance: ${attendancePct}%`, w - PAGE_MARGIN, infoTop + 9, { align: 'right' });
  }
  if (student?.id) {
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setFontSize', 8);
    call(doc, 'setTextColor', ...PALETTE.muted);
    call(doc, 'text', `Student ID: ${student.id}`, w - PAGE_MARGIN, infoTop + 18, { align: 'right' });
  }

  const tableTop = infoTop + 34;
  let y;
  if (!rows.length) {
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setFontSize', 10);
    call(doc, 'setTextColor', ...PALETTE.muted);
    call(doc, 'text', 'No results have been recorded for this term yet.', PAGE_MARGIN, tableTop);
    y = tableTop + 12;
  } else {
    y = drawTable(doc, {
      columns: [
        { key: 'subject', label: 'Subject', width: 70 },
        { key: 'marks', label: 'Marks', width: 45, render: (r) => `${r.marks ?? 0} / ${r.total ?? 100}` },
        { key: 'grade', label: 'Grade', width: 35, render: (r) => r.grade || '—' },
      ],
      rows,
      startY: tableTop,
      headerRenderer: renderHeader,
    });
  }

  y = ensureSpace(doc, y + 14, 42, renderHeader);
  call(doc, 'setFillColor', ...PALETTE.soft);
  call(doc, 'rect', PAGE_MARGIN, y - 7, w - PAGE_MARGIN * 2, 24, 'F');
  call(doc, 'setTextColor', ...PALETTE.ink);
  call(doc, 'setFont', 'helvetica', 'bold');
  call(doc, 'setFontSize', 10);
  call(doc, 'text', `Total: ${totalMarks} / ${totalOutOf}`, PAGE_MARGIN + 4, y + 2);
  call(doc, 'text', `Percentage: ${percentage}%`, PAGE_MARGIN + 68, y + 2);
  call(doc, 'text', `Grade: ${grade}`, PAGE_MARGIN + 128, y + 2);

  y += 38;
  call(doc, 'setDrawColor', ...PALETTE.line);
  call(doc, 'setLineWidth', 0.3);
  call(doc, 'line', PAGE_MARGIN, y, PAGE_MARGIN + 55, y);
  call(doc, 'line', w - PAGE_MARGIN - 55, y, w - PAGE_MARGIN, y);
  call(doc, 'setFont', 'helvetica', 'normal');
  call(doc, 'setFontSize', 8);
  call(doc, 'setTextColor', ...PALETTE.muted);
  call(doc, 'text', 'Class Teacher', PAGE_MARGIN, y + 5);
  call(doc, 'text', 'Principal', w - PAGE_MARGIN, y + 5, { align: 'right' });
  call(doc, 'text', `Issued on ${formatDate(new Date(), lang)}`, PAGE_MARGIN, y + 14);

  addFooters(doc, { lang });
  return doc.output('blob');
}

/**
 * Generate a fee receipt PDF. Payment details are optional; when present the
 * receipt reflects the recorded method, reference and paid date.
 */
export function generateFeeReceiptPdf({ fee = {}, student = {}, payment = {}, school = {}, lang = 'en' }) {
  const doc = new jsPDF();
  const schoolName = school?.name || schoolDisplayName();
  const meta = school?.academicYear || currentAcademicYear();
  const renderHeader = () =>
    drawHeader(doc, {
      title: 'Fee Payment Receipt',
      meta,
      schoolName,
    });

  renderHeader();

  const w = pageWidth(doc);
  const invoiceNo = fee.invoiceNo || fee.invoice_no || fee.id || 'N/A';
  const paid = fee.status === 'Paid' || Boolean(payment?.paidAt || payment?.reference);
  const method = payment?.method || fee.method || 'Bank Transfer';
  const amount = Number(fee.amount || 0);
  const paidDate = payment?.paidAt || fee.paidAt || fee.paid_at || new Date();

  const rows = [
    { label: 'Invoice Number', value: invoiceNo },
    { label: 'Student', value: `${student?.name || 'N/A'}${student?.className ? ` (${student.className})` : ''}` },
    { label: 'Amount', value: `Rs. ${amount.toLocaleString('en-US')}` },
    { label: 'Payment Method', value: method },
    { label: 'Reference', value: payment?.reference || payment?.transactionId || '—' },
    { label: 'Payment Date', value: formatDate(paidDate, lang) },
    { label: 'Status', value: paid ? 'Paid' : (fee.status || 'Pending') },
  ];

  let y = 64;
  call(doc, 'setFont', 'helvetica', 'normal');
  call(doc, 'setFontSize', 10);
  rows.forEach((row) => {
    call(doc, 'setTextColor', ...PALETTE.muted);
    call(doc, 'text', row.label, PAGE_MARGIN, y);
    call(doc, 'setTextColor', ...PALETTE.ink);
    call(doc, 'setFont', 'helvetica', 'bold');
    call(doc, 'text', String(row.value).slice(0, 70), PAGE_MARGIN + 70, y);
    call(doc, 'setFont', 'helvetica', 'normal');
    call(doc, 'setDrawColor', ...PALETTE.line);
    call(doc, 'setLineWidth', 0.15);
    call(doc, 'line', PAGE_MARGIN, y + 3.5, w - PAGE_MARGIN, y + 3.5);
    y += 12;
  });

  y += 8;
  call(doc, 'setFillColor', ...PALETTE.soft);
  call(doc, 'rect', PAGE_MARGIN, y - 6, w - PAGE_MARGIN * 2, 22, 'F');
  call(doc, 'setTextColor', ...PALETTE.primary);
  call(doc, 'setFont', 'helvetica', 'bold');
  call(doc, 'setFontSize', 12);
  call(doc, 'text', paid ? 'Payment received — thank you!' : 'Payment not settled yet', PAGE_MARGIN + 4, y + 7);

  y += 42;
  call(doc, 'setDrawColor', ...PALETTE.line);
  call(doc, 'line', w - PAGE_MARGIN - 55, y, w - PAGE_MARGIN, y);
  call(doc, 'setFont', 'helvetica', 'normal');
  call(doc, 'setFontSize', 8);
  call(doc, 'setTextColor', ...PALETTE.muted);
  call(doc, 'text', 'Accounts Office', w - PAGE_MARGIN, y + 5, { align: 'right' });

  addFooters(doc, { lang });
  return doc.output('blob');
}

/**
 * Open-ended table report PDF used by PdfExportButton for ledgers, results
 * and other tabular exports. Adds repeated headers, wrapped cells and footers.
 */
export function buildTableReportPdf({ title = 'Report', subtitle = '', columns = [], data = [], lang = 'en', school = null }) {
  const doc = new jsPDF();
  const schoolName = school?.name || schoolDisplayName();
  const renderHeader = () =>
    drawHeader(doc, {
      title: String(title || 'Report'),
      subtitle: subtitle || '',
      meta: currentAcademicYear(),
      schoolName,
    });
  renderHeader();
  const safeColumns = (Array.isArray(columns) ? columns : []).map((col) =>
    typeof col === 'string' ? { key: col, label: col } : col
  );
  if (!safeColumns.length && Array.isArray(data) && data.length && typeof data[0] === 'object') {
    safeColumns.push(...Object.keys(data[0]).map((key) => ({ key, label: key })));
  }
  if (safeColumns.length && Array.isArray(data) && data.length) {
    drawTable(doc, {
      columns: safeColumns,
      rows: data,
      startY: 62,
      headerRenderer: renderHeader,
    });
  } else {
    call(doc, 'setTextColor', ...PALETTE.muted);
    call(doc, 'setFontSize', 10);
    call(doc, 'text', 'No rows to include in this report.', PAGE_MARGIN, 62);
  }
  addFooters(doc, { lang });
  return doc;
}

export function generateTableReportPdf(options) {
  return buildTableReportPdf(options).output('blob');
}
