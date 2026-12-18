import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// The public marketing site stays open; dashboards and personal pages need a
// signed-in Clerk session. API routes check the session themselves so they can
// answer with JSON instead of a redirect.
const isProtectedRoute = createRouteMatcher([
  '/student(.*)',
  '/parent(.*)',
  '/admin(.*)',
  '/teacher(.*)',
  '/principal(.*)',
  '/accountant(.*)',
  '/profile(.*)',
  '/results(.*)',
  '/exams(.*)',
  '/rewards(.*)',
  '/quiz(.*)',
  '/timetable(.*)',
  '/fees(.*)',
  '/notifications(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isProtectedRoute(req)) return;

  const { userId, redirectToSignIn } = await auth();
  if (!userId) {
    return redirectToSignIn({ returnBackUrl: req.url });
  }
});

export const config = {
  matcher: [
    // Skip Next internals and static files, run on pages and API routes.
    '/((?!_next|.*\\..*).*)',
    '/(api|trpc)(.*)',
  ],
};
