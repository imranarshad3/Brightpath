import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bi, pickText, TRANSLATIONS } from '@/lib/i18n';
import {
  ACADEMIC_SECTIONS,
  COURSES,
  EXAM_SCHEDULE_SECONDARY,
  INITIAL_FEES,
  INITIAL_HOMEWORK,
  INITIAL_NOTICES,
  INITIAL_PARENTS,
  INITIAL_RESULTS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  QUIZ_BANK,
  RECORDED_LECTURES,
  ROLE_HOME_ROUTES,
  ROLE_PERMISSIONS,
  TIMETABLE,
  TIMETABLE_DAYS,
  TIMETABLE_SLOTS,
} from '@/lib/schoolData';

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, p));
    } else {
      keys.push(p);
    }
  }
  return keys.sort();
}

describe('lib/i18n', () => {
  it('creates bilingual objects with bi() and resolves text with pickText()', () => {
    const val = bi('Mathematics', 'ریاضی');
    expect(pickText(val, 'en')).toBe('Mathematics');
    expect(pickText(val, 'ur')).toBe('ریاضی');
    expect(pickText(val, 'fr')).toBe('Mathematics');
    expect(pickText({ en: 'Only EN' }, 'ur')).toBe('Only EN');
    expect(pickText('Plain string', 'ur')).toBe('Plain string');
    expect(pickText(null, 'en')).toBe('');
    expect(pickText(undefined, 'ur')).toBe('');
  });

  it('maintains exact key parity between English and Urdu translations', () => {
    expect(collectKeys(TRANSLATIONS.en)).toEqual(collectKeys(TRANSLATIONS.ur));
    expect(TRANSLATIONS.en.home.stats.length).toBe(TRANSLATIONS.ur.home.stats.length);
    expect(TRANSLATIONS.en.home.testimonials.length).toBe(TRANSLATIONS.ur.home.testimonials.length);
    expect(TRANSLATIONS.en.home.strip.length).toBe(TRANSLATIONS.ur.home.strip.length);
  });
});

describe('lib/schoolData invariants', () => {
  it('defines three unique academic sections with matching student routes', () => {
    expect(ACADEMIC_SECTIONS.map((s) => s.id)).toEqual(['primary', 'middle', 'secondary']);
    for (const s of ACADEMIC_SECTIONS) {
      expect(s.href).toBe(ROLE_HOME_ROUTES[`student-${s.id}`]);
      expect(pickText(s.title, 'en')).toBeTruthy();
      expect(pickText(s.title, 'ur')).toBeTruthy();
    }
  });

  it('defines courses with unique slugs, valid levels, and matching SubjectArtwork icons', () => {
    const slugs = COURSES.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const illusSrc = fs.readFileSync(path.resolve(process.cwd(), 'components/Illustrations.js'), 'utf8');
    for (const course of COURSES) {
      expect(['Primary', 'Middle', 'Secondary']).toContain(course.level);
      expect(Array.isArray(course.modules)).toBe(true);
      expect(course.modules.length).toBeGreaterThan(0);
      expect(illusSrc).toMatch(new RegExp(`['"]?${course.slug}['"]?\\s*:`));
      for (const mod of course.modules) {
        expect(['video', 'notes', 'quiz']).toContain(mod.type);
        expect(pickText(mod.title, 'en')).toBeTruthy();
        expect(pickText(mod.title, 'ur')).toBeTruthy();
      }
    }
  });

  it('has valid QUIZ_BANK answers within option bounds across all sections', () => {
    for (const section of ['Primary', 'Middle', 'Secondary']) {
      const bank = QUIZ_BANK[section];
      expect(bank).toBeDefined();
      expect(bank.questions.length).toBeGreaterThan(0);
      for (const q of bank.questions) {
        expect(pickText(q.q, 'en')).toBeTruthy();
        expect(pickText(q.q, 'ur')).toBeTruthy();
        expect(q.options.length).toBe(4);
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
    }
  });

  it('keeps TIMETABLE dimensions aligned with TIMETABLE_SLOTS and TIMETABLE_DAYS', () => {
    expect(TIMETABLE_SLOTS.length).toBe(6);
    expect(TIMETABLE_DAYS.length).toBe(5);
    for (const view of ['Primary', 'Middle', 'Secondary', 'Teacher']) {
      expect(TIMETABLE[view].length).toBe(TIMETABLE_SLOTS.length);
      for (const row of TIMETABLE[view]) {
        expect(row.length).toBe(TIMETABLE_DAYS.length);
      }
    }
  });

  it('ensures seeded students, teachers, parents, fees, homework, notices, and results are internally consistent', () => {
    const uniqueIds = (arr) => new Set(arr.map((x) => x.id)).size === arr.length;
    expect(uniqueIds(INITIAL_STUDENTS)).toBe(true);
    expect(uniqueIds(INITIAL_TEACHERS)).toBe(true);
    expect(uniqueIds(INITIAL_PARENTS)).toBe(true);
    expect(uniqueIds(INITIAL_FEES)).toBe(true);
    expect(uniqueIds(INITIAL_NOTICES)).toBe(true);
    expect(uniqueIds(INITIAL_HOMEWORK)).toBe(true);
    expect(uniqueIds(INITIAL_RESULTS)).toBe(true);
    expect(uniqueIds(RECORDED_LECTURES)).toBe(true);

    for (const stu of INITIAL_STUDENTS) {
      expect(stu.attendancePct).toBeGreaterThanOrEqual(0);
      expect(stu.attendancePct).toBeLessThanOrEqual(100);
      expect(stu.avgMarks).toBeGreaterThanOrEqual(0);
      expect(stu.avgMarks).toBeLessThanOrEqual(100);
    }

    for (const fee of INITIAL_FEES) {
      expect(fee.amount).toBeGreaterThan(0);
      expect(fee.paidAmount).toBeGreaterThanOrEqual(0);
      expect(fee.paidAmount).toBeLessThanOrEqual(fee.amount);
      if (fee.status === 'Paid') {
        expect(fee.paidAmount).toBe(fee.amount);
      } else {
        expect(fee.paidAmount).toBeLessThan(fee.amount);
      }
    }

    for (const res of INITIAL_RESULTS) {
      expect(res.marks).toBeGreaterThanOrEqual(0);
      expect(res.marks).toBeLessThanOrEqual(res.total);
    }

    expect(EXAM_SCHEDULE_SECONDARY.length).toBeGreaterThan(0);
    expect(ROLE_PERMISSIONS.length).toBe(6);
  });
});
