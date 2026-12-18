/**
 * Small dependency-free CSV utilities shared by admin bulk import/export,
 * accountant ledgers and report downloads. No network, no DOM assumptions in
 * the parsers so they can be unit tested anywhere.
 */

/** Parse CSV text into a matrix of raw cell strings. Handles quotes, escaped quotes and newlines. */
export function parseCsv(text) {
  const input = String(text ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && input[i + 1] === '\n') i += 1;
      row.push(cell);
      cell = '';
      if (row.some((value) => value.trim() !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.trim() !== '')) rows.push(row);
  }

  return rows;
}

const normalizeHeader = (value) =>
  String(value ?? '')
    .trim()
    .replace(/^\uFEFF/, '')
    .replace(/[\s-]+/g, '_')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase();

/**
 * Parse CSV into objects keyed by normalized header names. Supports common
 * human header aliases (Full Name / name, Class / className, etc.).
 */
export function parseCsvObjects(text) {
  const matrix = parseCsv(text);
  if (!matrix.length) return [];
  const headers = matrix[0].map(normalizeHeader);
  const alias = {
    name: 'full_name',
    student: 'full_name',
    student_name: 'full_name',
    fullname: 'full_name',
    'full_name': 'full_name',
    email_address: 'email',
    phone_number: 'phone',
    mobile: 'phone',
    contact: 'phone',
    class: 'class_name',
    classname: 'class_name',
    grade: 'class_name',
    level: 'section',
    role: 'role',
    section: 'section',
  };
  const mapped = headers.map((h) => alias[h] || h);
  return matrix.slice(1).map((cells) => {
    const row = {};
    mapped.forEach((key, idx) => {
      row[key] = String(cells[idx] ?? '').trim();
    });
    return row;
  });
}

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/**
 * Serialize rows to RFC-4180 CSV. Accepts an array of objects or arrays.
 * `columns` may be an array of keys or `{ key, label }` objects.
 */
export function toCsv(rows = [], columns = null) {
  const list = Array.isArray(rows) ? rows : [];
  let keys;
  let headerRow;

  if (Array.isArray(columns) && columns.length) {
    keys = columns.map((c) => (typeof c === 'string' ? c : c.key));
    headerRow = columns.map((c) => (typeof c === 'string' ? c : c.label || c.key));
  } else {
    const first = list[0];
    keys = Array.isArray(first) ? first.map((_, i) => i) : Object.keys(first || {});
    headerRow = keys;
  }

  if (!list.length) return `${headerRow.map(escapeCell).join(',')}\n`;

  const lines = [headerRow.map(escapeCell).join(',')];
  for (const row of list) {
    if (Array.isArray(row)) {
      lines.push(row.map(escapeCell).join(','));
    } else {
      lines.push(keys.map((key) => escapeCell(row?.[key])).join(','));
    }
  }
  return `${lines.join('\r\n')}\r\n`;
}

/** Trigger a browser download for CSV content. Safe to import from client code. */
export function downloadCsv(filename, csvText) {
  if (typeof document === 'undefined') return;
  const blob = new Blob([`\uFEFF${csvText}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Roles that may be created through the admin directory / bulk import. */
export const BULK_IMPORT_ROLES = ['student', 'teacher', 'parent', 'accountant'];

/** Normalize a bulk-import row; returns `{ value, errors }`. */
export function normalizeProfileImportRow(row, index = 0) {
  const errors = [];
  const role = String(row.role || 'student').trim().toLowerCase();
  const fullName = String(row.full_name || '').trim();
  const email = String(row.email || '').trim().toLowerCase();
  const phone = String(row.phone || '').trim();
  const sectionRaw = String(row.section || '').trim().toLowerCase();
  const className = String(row.class_name || '').trim();

  if (!fullName) errors.push('full_name_required');
  if (fullName.length > 120) errors.push('full_name_too_long');
  if (!BULK_IMPORT_ROLES.includes(role)) errors.push('invalid_role');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('invalid_email');
  if (phone && phone.length > 40) errors.push('invalid_phone');

  let section = null;
  if (role === 'student') {
    if (!sectionRaw) errors.push('section_required');
    else {
      const key = sectionRaw.startsWith('prim')
        ? 'primary'
        : sectionRaw.startsWith('mid')
          ? 'middle'
          : sectionRaw.startsWith('sec')
            ? 'secondary'
            : null;
      if (!key) errors.push('invalid_section');
      else section = key;
    }
    if (!className) errors.push('class_name_required');
  }

  return {
    rowNumber: index + 2,
    value: {
      role,
      full_name: fullName,
      email: email || null,
      phone: phone || null,
      section,
      class_name: role === 'student' ? className || null : null,
    },
    errors,
  };
}
