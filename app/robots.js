import { siteOrigin } from '@/lib/site-origin';
export default function robots() {
  const privateRoutes = [
    '/admin',
    '/principal',
    '/accountant',
    '/teacher',
    '/parent',
    '/student',
    '/profile',
    '/results',
    '/fees',
    '/timetable',
    '/rewards',
    '/quiz',
    '/notifications',
    '/api',
  ];

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Signed-in portals and APIs should never be crawled or indexed.
      disallow: privateRoutes,
    },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
