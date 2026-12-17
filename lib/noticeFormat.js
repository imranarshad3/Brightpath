import { pickText } from './i18n';

/**
 * Normalizes notice rows returned by `/api/notices` (raw snake_case columns)
 * into the view shape used across the site.
 *
 * Localization happens here, at render time, so switching language does not
 * require a refetch and never leaves an English title inside the Urdu UI.
 */

const CATEGORY_LABELS = {
  exam: 'Exams',
  exams: 'Exams',
  event: 'Events',
  events: 'Events',
  fee: 'Fees',
  fees: 'Fees',
  holiday: 'Holidays',
  holidays: 'Holidays',
  general: 'General',
};

const CATEGORY_LABELS_UR = {
  exam: 'امتحانات',
  exams: 'امتحانات',
  event: 'تقریبات',
  events: 'تقریبات',
  fee: 'فیس',
  fees: 'فیس',
  holiday: 'تعطیلات',
  holidays: 'تعطیلات',
  general: 'عمومی',
};

export function formatNoticeDate(value, lang = 'en') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return '';
  }
}

export function formatNotice(row, lang = 'en') {
  if (!row) return null;
  const ur = lang === 'ur';
  const rawCategory = String(row.category || 'General').trim() || 'General';
  const key = rawCategory.toLowerCase();
  const titleEn = pickText(row.title, 'en');
  const titleUr = row.title_ur || pickText(row.title, 'ur');
  const bodyEn = pickText(row.body, 'en');
  const bodyUr = row.body_ur || pickText(row.body, 'ur');

  return {
    id: row.id,
    title: (ur && titleUr) || titleEn,
    body: (ur && bodyUr) || bodyEn,
    category: rawCategory,
    categoryLabel: ur
      ? CATEGORY_LABELS_UR[key] || rawCategory
      : CATEGORY_LABELS[key] || rawCategory,
    date: formatNoticeDate(row.published_at || row.date, lang),
    pinned: Boolean(row.pinned),
  };
}

export function formatNotices(rows, lang = 'en') {
  return (Array.isArray(rows) ? rows : []).map((row) => formatNotice(row, lang)).filter(Boolean);
}
