'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { COURSES } from '../lib/schoolData';
import { SubjectArtwork } from './Illustrations';

export { COURSES };

export default function CourseCard({ course }) {
  const { tr } = useApp();
  return (
    <Link href={`/courses/${course.slug}`} className="card course-card">
      <div className={`icon-tile ${course.tile}`}>
        <SubjectArtwork slug={course.slug} size={28} />
      </div>
      <h3>{tr(course.name)}</h3>
      <p>{tr(course.desc)}</p>
      <span className="badge badge-purple">{tr(course.levelLabel || course.level)}</span>
    </Link>
  );
}
