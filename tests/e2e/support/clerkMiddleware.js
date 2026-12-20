import { E2E_COOKIE, getUserByKey } from './users.js';

function patternToRegex(pattern) {
  const source = String(pattern)
    .split('(.*)')
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp(`^${source}$`);
}

export function createRouteMatcher(patterns = []) {
  const list = Array.isArray(patterns) ? patterns : [patterns];
  const regexes = list.map(patternToRegex);
  return (req) => {
    const pathname = new URL(req.url).pathname;
    return regexes.some((re) => re.test(pathname));
  };
}

export function clerkMiddleware(handler) {
  return async function middleware(req, event) {
    const auth = async () => {
      const key = req.cookies?.get(E2E_COOKIE)?.value;
      const user = getUserByKey(key);
      return {
        userId: user ? user.clerkId : null,
        redirectToSignIn: ({ returnBackUrl } = {}) => {
          const url = new URL('/sign-in', req.url);
          if (returnBackUrl) url.searchParams.set('redirect_url', returnBackUrl);
          return Response.redirect(url, 307);
        },
      };
    };
    return handler(auth, req, event);
  };
}
