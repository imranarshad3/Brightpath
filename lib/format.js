/**
 * Shared bilingual formatting helpers.
 *
 * Server queries keep raw ISO timestamps and raw status/section keys; the UI
 * formats them at render time using the active language so switching between
 * English and Urdu never leaves English dates or statuses in the Urdu UI.
 */

const UR_LOCALE = 'ur-PK';
const EN_LOCALE = 'en-GB';

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  // Date-only strings (YYYY-MM-DD) are calendar dates, not instants.
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function safeFormat(locale, options, date) {
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return '';
  }
}

export function formatDate(value, lang = 'en') {
  const date = toDate(value);
  if (!date) return '';
  return safeFormat(
    lang === 'ur' ? UR_LOCALE : EN_LOCALE,
    { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' },
    date,
  );
}

export function formatMonth(value, lang = 'en') {
  const date = toDate(value);
  if (!date) return '';
  return safeFormat(
    lang === 'ur' ? UR_LOCALE : EN_LOCALE,
    { month: 'long', year: 'numeric', timeZone: 'UTC' },
    date,
  );
}

export function formatLongDate(value, lang = 'en') {
  const date = toDate(value);
  if (!date) return '';
  return safeFormat(
    lang === 'ur' ? UR_LOCALE : EN_LOCALE,
    { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' },
    date,
  );
}

export function formatToday(lang = 'en') {
  return safeFormat(
    lang === 'ur' ? UR_LOCALE : EN_LOCALE,
    { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' },
    new Date(),
  );
}

export function formatWeekday(value, lang = 'en', width = 'short') {
  const date = toDate(value);
  if (!date) return '';
  return safeFormat(
    lang === 'ur' ? UR_LOCALE : EN_LOCALE,
    { weekday: width, timeZone: 'UTC' },
    date,
  );
}

const DAY_SHORT = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
};

export function dayShort(dayIndex, lang = 'en') {
  const list = lang === 'ur' ? DAY_SHORT.ur : DAY_SHORT.en;
  return list[Number(dayIndex)] || '';
}

export function formatMoney(amount, lang = 'en') {
  const value = Number(amount || 0).toLocaleString('en-US');
  return lang === 'ur' ? `${value} روپے` : `Rs. ${value}`;
}

const STATUS_LABELS_UR = {
  Paid: 'ادا شدہ',
  Pending: 'واجب الادا',
  Overdue: 'تاخیر شدہ',
  Submitted: 'جمع شدہ',
  Present: 'حاضر',
  Absent: 'غیر حاضر',
  Late: 'دیر سے',
  Leave: 'رخصت',
  Active: 'فعال',
  Inactive: 'غیر فعال',
  Completed: 'مکمل',
  Failed: 'ناکام',
  'Bank Transfer': 'بینک ٹرانسفر',
  Cash: 'نقد',
  'Cash Desk': 'اسکول دفتر میں نقد',
  Card: 'کارڈ',
  JazzCash: 'جاز کیش',
  Easypaisa: 'ایزی پیسہ',
  'Online Card': 'آن لائن کارڈ',
};

export function statusLabel(status, lang = 'en') {
  if (!status) return '';
  if (lang === 'ur') return STATUS_LABELS_UR[status] || status;
  return status;
}

const SECTION_LABELS = {
  primary: { en: 'Primary (PG – Class 4)', ur: 'پرائمری (پلے گروپ – 4)' },
  middle: { en: 'Middle (Class 5 – 8)', ur: 'مڈل (جماعت 5 – 8)' },
  secondary: { en: 'Secondary (Class 9 – 10)', ur: 'سیکنڈری (جماعت 9 – 10)' },
};

export function sectionLabel(section, lang = 'en') {
  if (!section) return '';
  const raw = String(section).toLowerCase();
  const key = raw.startsWith('prim') ? 'primary' : raw.startsWith('mid') ? 'middle' : raw.startsWith('sec') ? 'secondary' : null;
  if (!key) return section;
  return SECTION_LABELS[key][lang === 'ur' ? 'ur' : 'en'];
}

export function sectionShortLabel(section, lang = 'en') {
  const raw = String(section || '').toLowerCase();
  if (raw.startsWith('prim')) return lang === 'ur' ? 'پرائمری' : 'Primary';
  if (raw.startsWith('mid')) return lang === 'ur' ? 'مڈل' : 'Middle';
  if (raw.startsWith('sec')) return lang === 'ur' ? 'سیکنڈری' : 'Secondary';
  return section || '';
}

export function termLabel(term, lang = 'en') {
  if (!term) return '';
  if (lang !== 'ur') return term;
  const map = {
    'Term 1': 'ٹرم 1',
    'Term 2': 'ٹرم 2',
    'Term 3': 'ٹرم 3',
    'Mid Term': 'درمیانی امتحان',
    'Final Term': 'سالانہ امتحان',
  };
  return map[term] || term;
}
