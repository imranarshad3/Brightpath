import CourseDetailClient from './CourseDetailClient';
import { pickText } from '../../../lib/i18n';
import { COURSES } from '../../../lib/schoolData';

export function generateStaticParams() {
  return COURSES.map((c) => ({ subject: c.slug }));
}

export function generateMetadata({ params }) {
  const course = COURSES.find((c) => c.slug === params.subject) || COURSES[0];
  return {
    title: `${pickText(course.name, 'en')} — BrightPath Courses`,
    description: pickText(course.desc, 'en'),
  };
}

export default function CourseDetailPage({ params }) {
  return <CourseDetailClient slug={params.subject} />;
}
