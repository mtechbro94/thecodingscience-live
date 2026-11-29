import { index, layout, route } from '@react-router/dev/routes';

/**
 * Route config (architecture §4). Public pages, auth, checkout and dashboards are added phase by phase;
 * legacy Flask URLs get 301s in routes/legacy-redirects.jsx.
 */
export default [
  layout('components/layout/SiteLayout.jsx', [
    index('routes/public/home.jsx'),
  ]),
  // Legacy URLs → new slugs/paths (permanent redirects keep rankings and shared links working).
  route('blogs', 'routes/legacy-redirects.jsx', { id: 'legacy-blogs' }),
  route('career', 'routes/legacy-redirects.jsx', { id: 'legacy-career' }),
  route('student-login', 'routes/legacy-redirects.jsx', { id: 'legacy-student-login' }),
  route('trainer-login', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-login' }),
  route('profile', 'routes/legacy-redirects.jsx', { id: 'legacy-profile' }),
  route('trainer-dashboard', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-dashboard' }),
  route('*', 'routes/not-found.jsx'),
];
