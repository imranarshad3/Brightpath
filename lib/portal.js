import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentProfile } from './auth';
import { homeRouteFor, ROLE_HOME_ROUTES } from './schoolData';

/**
 * Server-side gate for a portal page.
 *
 * Middleware only proves *someone* is signed in; this proves the right someone
 * is on the page. A parent opening /admin is redirected to their own portal
 * instead of being shown a dashboard full of other people's numbers.
 */
export async function requirePortal({ roles, section } = {}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect('/sign-in');

  if (roles && !roles.includes(profile.role)) {
    redirect(homeRouteFor(profile));
  }

  if (section && profile.role === 'student' && profile.section && profile.section !== section) {
    redirect(`/student/${profile.section}`);
  }

  return profile;
}
