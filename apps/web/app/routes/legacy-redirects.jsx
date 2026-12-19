import { redirect } from 'react-router';

/**
 * Static legacy path → new path. ID-based legacy URLs (/course/:id, /course-content/:id, /enroll/:id)
 * need the catalog to map ids to slugs and are added with the catalog phase.
 */
export const LEGACY_REDIRECTS = {
  '/blogs': '/blog',
  '/career': '/careers',
  '/career-tracks': '/programs',
  '/program': '/programs',
  '/team': '/about#team',
  '/student-login': '/login',
  '/student_login': '/login',
  '/trainer-login': '/login/trainer',
  '/trainer_login': '/login/trainer',
  '/profile': '/dashboard/profile',
  '/trainer-dashboard': '/trainer',
  '/payment-success': '/dashboard/orders',
  '/payment-failed': '/dashboard/orders',
};

/** Legacy paths with a parameter that maps 1:1. */
const PATTERNS = [
  [/^\/hi(\/.*)?$/, (/** @type {string | undefined} */ rest) => rest || '/'],
  [/^\/career-track\/([a-z0-9-]+)$/, (/** @type {string} */ slug) => `/career-tracks/${slug}`],
  [/^\/course-content\/(\d+)$/, (/** @type {string} */ id) => `/dashboard/courses/${id}`],
];

/** @param {{ request: Request }} args */
export function loader({ request }) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  let to = LEGACY_REDIRECTS[path];
  for (const [re, fn] of PATTERNS) {
    const m = path.match(/** @type {RegExp} */ (re));
    if (!to && m) to = /** @type {(s: string) => string} */ (fn)(/** @type {string} */ (m[1]));
  }
  if (!to) throw new Response('Not found', { status: 404 });
  return redirect(to + url.search, 301);
}
