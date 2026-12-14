import { notFound } from 'next/navigation';
import CourseDetailClient from './CourseDetailClient';
import { pickText } from '../../../lib/i18n';
import { COURSES } from '../../../lib/schoolData';

export function generateStaticParams() {
  return COURSES.map((c) => ({ subject: c.slug }));
}

export async function generateMetadata({ params }) {
  const { subject } = await params;
  const course = COURSES.find((c) => c.slug === subject);
  if (!course) return { title: 'Course not found — BrightPath School' };
  return {
    title: `${pickText(course.name, 'en')} — BrightPath Courses`,
    description: pickText(course.desc, 'en'),
  };
}

export default async function CourseDetailPage({ params }) {
  const { subject } = await params;
  if (!COURSES.some((c) => c.slug === subject)) notFound();
  return <CourseDetailClient slug={subject} />;
}
