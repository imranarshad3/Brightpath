import { COURSES } from '@/lib/schoolData';

const BASE_URL = 'https://brightpath.edu.pk';

const STATIC_ROUTES = [
  '',
  '/about',
  '/academics',
  '/admissions',
  '/classes',
  '/courses',
  '/lms',
  '/gallery',
  '/portals',
  '/notices',
  '/results',
  '/fees',
  '/calendar',
  '/contact',
  '/sign-in',
  '/sign-up',
];

export default function sitemap() {
  const now = new Date();
  const pages = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.7,
  }));

  const coursePages = COURSES.map((course) => ({
    url: `${BASE_URL}/courses/${course.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...pages, ...coursePages];
}
