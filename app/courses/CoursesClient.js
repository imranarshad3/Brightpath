'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import CourseCard from '../../components/CourseCard';
import { CtaBand } from '../../components/PublicPages';
import { Button, EmptyState, FilterChips, SearchBar } from '../../components/ui';
import { COURSES } from '../../lib/schoolData';

export default function CoursesClient() {
  const { lang, tr } = useApp();
  const searchParams = useSearchParams();
  const [level, setLevel] = useState('All');
  const [query, setQuery] = useState('');

  const queryParam = searchParams.get('q') || '';

  // Keep the search box in sync with the header search (?q=…) and back/forward navigation.
  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  const LEVEL_OPTIONS = [
    { value: 'All', label: lang === 'ur' ? 'تمام سطحیں' : 'All Levels' },
    { value: 'Primary', label: lang === 'ur' ? 'پرائمری (پلے گروپ–4)' : 'Primary (PG – 4)' },
    { value: 'Middle', label: lang === 'ur' ? 'مڈل (جماعت 5–8)' : 'Middle (5 – 8)' },
    { value: 'Secondary', label: lang === 'ur' ? 'سیکنڈری (جماعت 9–10)' : 'Secondary (9 – 10)' },
  ];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter((c) => {
      if (level !== 'All' && c.level !== level) return false;
      if (!q) return true;
      return (
        tr(c.name).toLowerCase().includes(q) ||
        tr(c.desc).toLowerCase().includes(q) ||
        c.teacher.toLowerCase().includes(q)
      );
    });
  }, [level, query, tr]);

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">
          {lang === 'ur' ? 'ڈیجیٹل لرننگ کتب خانہ' : 'Digital Learning Library'}
        </span>
        <h1>{lang === 'ur' ? 'ہمارے کورسز اور مضامین' : 'Our Courses'}</h1>
        <p>
          {lang === 'ur'
            ? 'پلے گروپ تا جماعت دہم تمام مضامین کے لیکچرز، نوٹس اور کوئزز دریافت کریں۔'
            : 'Explore interactive subjects, chapters, video lessons, and quizzes from Play Group to Class 10.'}
        </p>
      </div>

      <div className="toolbar">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder={lang === 'ur' ? 'مضمون یا استاد تلاش کریں…' : 'Search subject or teacher…'}
          ariaLabel={lang === 'ur' ? 'کورس تلاش کریں' : 'Search courses'}
        />
        <FilterChips
          items={LEVEL_OPTIONS}
          active={level}
          onSelect={setLevel}
          ariaLabel={lang === 'ur' ? 'سیکشن فلٹر' : 'Filter courses by section'}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={lang === 'ur' ? 'کوئی کورس نہیں ملا' : 'No matching courses found'}
          description={
            lang === 'ur'
              ? 'اپنی تلاش یا سیکشن فلٹر تبدیل کر کے دوبارہ دیکھیں۔'
              : 'Try clearing your search or switching to All Levels.'
          }
          action={
            <Button
              variant="ghost"
              onClick={() => {
                setQuery('');
                setLevel('All');
              }}
            >
              {lang === 'ur' ? 'فلٹرز صاف کریں' : 'Reset Filters'}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-3">
          {list.map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
        </div>
      )}
      <CtaBand />
    </div>
  );
}
