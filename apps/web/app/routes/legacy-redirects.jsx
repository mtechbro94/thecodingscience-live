import { redirect } from 'react-router';

/**
 * Static legacy path → new path. ID-based legacy URLs (/course/:id, /course-content/:id, /enroll/:id)
 * need the catalog to map ids to slugs and are added with the catalog phase.
 */
export const LEGACY_REDIRECTS = {
  '/blogs': '/blog',
  '/career': '/careers',
  '/student-login': '/login',
  '/student_login': '/login',
  '/trainer-login': '/login/trainer',
  '/trainer_login': '/login/trainer',
  '/profile': '/dashboard/profile',
  '/trainer-dashboard': '/trainer',
};

/** @param {{ request: Request }} args */
export function loader({ request }) {
  const url = new URL(request.url);
  const to = LEGACY_REDIRECTS[url.pathname.replace(/\/+$/, '')];
  if (!to) throw new Response('Not found', { status: 404 });
  return redirect(to + url.search, 301);
}
