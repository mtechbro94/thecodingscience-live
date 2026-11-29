import { index, layout, prefix, route } from '@react-router/dev/routes';

/**
 * Route config (architecture §4). Public pages, checkout and dashboards are filled in phase by phase;
 * legacy Flask URLs get 301s in routes/legacy-redirects.jsx.
 */
export default [
  layout('components/layout/SiteLayout.jsx', [
    index('routes/public/home.jsx'),
  ]),

  layout('components/layout/AuthLayout.jsx', [
    route('login', 'routes/auth/login.jsx'),
    route('login/trainer', 'routes/auth/trainer-login.jsx'),
    route('login/admin', 'routes/auth/admin-login.jsx'),
    route('forgot-password', 'routes/auth/forgot-password.jsx'),
    route('reset-password', 'routes/auth/reset-password.jsx'),
  ]),

  // Client-rendered dashboards, each behind a role guard.
  ...prefix('dashboard', [layout('routes/dashboard/student-layout.jsx', [index('routes/dashboard/welcome.jsx', { id: 'student-home' })])]),
  ...prefix('trainer', [layout('routes/dashboard/trainer-layout.jsx', [index('routes/dashboard/welcome.jsx', { id: 'trainer-home' })])]),
  ...prefix('admin', [layout('routes/dashboard/admin-layout.jsx', [index('routes/dashboard/welcome.jsx', { id: 'admin-home' })])]),

  // Legacy URLs → new paths (permanent redirects keep rankings and shared links working).
  route('blogs', 'routes/legacy-redirects.jsx', { id: 'legacy-blogs' }),
  route('career', 'routes/legacy-redirects.jsx', { id: 'legacy-career' }),
  route('student-login', 'routes/legacy-redirects.jsx', { id: 'legacy-student-login' }),
  route('student_login', 'routes/legacy-redirects.jsx', { id: 'legacy-student-login-2' }),
  route('trainer-login', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-login' }),
  route('trainer_login', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-login-2' }),
  route('profile', 'routes/legacy-redirects.jsx', { id: 'legacy-profile' }),
  route('trainer-dashboard', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-dashboard' }),
  route('*', 'routes/not-found.jsx'),
];
