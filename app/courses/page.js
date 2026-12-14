import { Suspense } from 'react';
import CoursesClient from './CoursesClient';

export const metadata = {
  title: 'Courses — BrightPath School & LMS',
  description: 'Explore Primary, Middle, and Secondary subjects with lectures and quizzes.',
};

export default function CoursesPage() {
  // useSearchParams (inside CoursesClient) must sit behind a Suspense boundary.
  return (
    <Suspense fallback={<div className="container page" />}>
      <CoursesClient />
    </Suspense>
  );
}
