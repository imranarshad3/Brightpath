import { siteOrigin } from '@/lib/site-origin';
import { COURSES } from '@/lib/schoolData';

const STATIC_ROUTES = [
  '',
  '/about',
  '/academics',
  '/admissions',
  '/classes',
  '/courses',
  '/gallery',
  '/lms',
  '/portals',
  '/notices',
  '/calendar',
  '/contact',
  '/privacy',
  '/terms',
];

export default function sitemap() {
  const origin = siteOrigin();
  const pages = STATIC_ROUTES.map((route) => ({
    url: `${origin}${route}`,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.7,
  }));

  const coursePages = COURSES.map((course) => ({
    url: `${origin}/courses/${course.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...pages, ...coursePages];
}
