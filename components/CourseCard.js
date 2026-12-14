'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { COURSES } from '../lib/schoolData';
import { SubjectArtwork } from './Illustrations';

export { COURSES };

export default function CourseCard({ course }) {
  const { tr, lang } = useApp();
  const ur = lang === 'ur';
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="card course-card"
      data-letter={tr(course.name).trim().charAt(0)}
      data-tone={course.tile}
    >
      <div className={`icon-tile ${course.tile}`}>
        <SubjectArtwork slug={course.slug} size={28} />
      </div>
      <h3>{tr(course.name)}</h3>
      <p>{tr(course.desc)}</p>
      <span className="course-card-meta">
        <span>
          {course.chapters} {ur ? 'ابواب' : 'chapters'}
        </span>
        <span className="dot-sep" aria-hidden="true">
          ·
        </span>
        <span>
          {course.lectures} {ur ? 'اسباق' : 'lessons'}
        </span>
      </span>
      <span className="badge badge-purple">{tr(course.levelLabel || course.level)}</span>
    </Link>
  );
}
