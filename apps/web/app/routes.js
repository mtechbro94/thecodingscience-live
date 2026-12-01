import { index, layout, prefix, route } from '@react-router/dev/routes';

/** Public pages, built once per locale. English ids are the defaults; Hindi ones get a "hi-" prefix. @param {string} id */
function publicRoutes(id) {
  const o = (/** @type {string} */ name) => (id ? { id: `${id}${name}` } : {});
  return [
    index('routes/public/home.jsx', o('home')),
    route('courses', 'routes/public/courses.jsx', o('courses')),
    route('courses/:slug', 'routes/public/course-detail.jsx', o('course')),
    route('career-tracks/:slug', 'routes/public/track-detail.jsx', o('track')),
    route('programs', 'routes/public/programs.jsx', o('programs')),
    route('blog', 'routes/public/blog.jsx', o('blog')),
    route('blog/:slug', 'routes/public/blog-post.jsx', o('blog-post')),
    route('internships', 'routes/public/internships.jsx', o('internships')),
    route('careers', 'routes/public/careers.jsx', o('careers')),
    route('about', 'routes/public/about.jsx', o('about')),
    route('contact', 'routes/public/contact.jsx', o('contact')),
    route('search', 'routes/public/search.jsx', o('search')),
    route('privacy', 'routes/public/legal.jsx', { id: `${id}legal-privacy` }), // one file, three pages: ids must differ
    route('terms', 'routes/public/legal.jsx', { id: `${id}legal-terms` }), // one file, three pages: ids must differ
    route('refund-policy', 'routes/public/legal.jsx', { id: `${id}legal-refund` }), // one file, three pages: ids must differ
  ];
}

/**
 * Route config (architecture §4). Public pages, checkout and dashboards are filled in phase by phase;
 * legacy Flask URLs get 301s in routes/legacy-redirects.jsx.
 */
export default [
  layout('components/layout/SiteLayout.jsx', [
    ...publicRoutes(''),
    // Hindi versions of every public page (same files, ids prefixed so they stay unique).
    ...prefix('hi', publicRoutes('hi-')),
    route('newsletter/confirm', 'routes/public/newsletter-confirm.jsx'),
    route('verify/:code', 'routes/public/verify.jsx'),
  ]),

  layout('components/layout/AuthLayout.jsx', [
    route('login', 'routes/auth/login.jsx'),
    route('login/trainer', 'routes/auth/trainer-login.jsx'),
    route('login/admin', 'routes/auth/admin-login.jsx'),
    route('forgot-password', 'routes/auth/forgot-password.jsx'),
    route('reset-password', 'routes/auth/reset-password.jsx'),
  ]),

  // Checkout (students only, client-rendered).
  ...prefix('checkout', [
    layout('routes/checkout/layout.jsx', [
      route(':type/:slug', 'routes/checkout/summary.jsx'),
      route('orders/:id/upi', 'routes/checkout/upi.jsx'),
      route('orders/:id/success', 'routes/checkout/result.jsx', { id: 'checkout-success' }),
      route('orders/:id/failed', 'routes/checkout/result.jsx', { id: 'checkout-failed' }),
    ]),
  ]),

  // Client-rendered dashboards, each behind a role guard.
  ...prefix('dashboard', [layout('routes/dashboard/student-layout.jsx', [
    index('routes/student/overview.jsx'),
    route('courses/:id', 'routes/student/course.jsx'),
    route('orders', 'routes/student/orders.jsx'),
    route('notifications', 'routes/shared/notifications.jsx', { id: 'student-notifications' }),
    route('profile', 'routes/shared/profile.jsx', { id: 'student-profile' }),
  ])]),
  ...prefix('trainer', [layout('routes/dashboard/trainer-layout.jsx', [
    index('routes/trainer/overview.jsx'),
    route('courses/:id', 'routes/trainer/course.jsx'),
    route('blog', 'routes/trainer/blogs.jsx'),
    route('blog/new', 'routes/trainer/blog-edit.jsx', { id: 'trainer-blog-new' }),
    route('blog/:id', 'routes/trainer/blog-edit.jsx', { id: 'trainer-blog-edit' }),
    route('notifications', 'routes/shared/notifications.jsx', { id: 'trainer-notifications' }),
    route('profile', 'routes/shared/profile.jsx', { id: 'trainer-profile' }),
  ])]),
  ...prefix('admin', [layout('routes/dashboard/admin-layout.jsx', [
    index('routes/admin/overview.jsx'),
    route('payments', 'routes/admin/payments.jsx'),
    route('orders', 'routes/admin/orders.jsx'),
    route('courses/:id', 'routes/admin/course.jsx'),
    ...['users', 'courses', 'tracks', 'combos', 'blog', 'coupons', 'internships', 'positions', 'stories']
      .map((r) => route(r, 'routes/admin/resource.jsx', { id: `admin-${r}` })),
    route('leads/:id?', 'routes/admin/leads.jsx'),
    route('inbox', 'routes/admin/inbox.jsx'),
    route('content', 'routes/admin/content.jsx'),
    route('settings', 'routes/admin/settings.jsx'),
    route('audit-log', 'routes/admin/audit.jsx'),
    route('profile', 'routes/shared/profile.jsx', { id: 'admin-profile' }),
  ])]),

  // Legacy URLs → new paths (permanent redirects keep rankings and shared links working).
  route('course/:id', 'routes/public/legacy-course.jsx', { id: 'legacy-course' }),
  route('enroll/:id', 'routes/public/legacy-course.jsx', { id: 'legacy-enroll' }),
  route('course-content/:id', 'routes/legacy-redirects.jsx', { id: 'legacy-course-content' }),
  route('career-track/:slug', 'routes/legacy-redirects.jsx', { id: 'legacy-career-track' }),
  route('blogs', 'routes/legacy-redirects.jsx', { id: 'legacy-blogs' }),
  route('career', 'routes/legacy-redirects.jsx', { id: 'legacy-career' }),
  route('student-login', 'routes/legacy-redirects.jsx', { id: 'legacy-student-login' }),
  route('student_login', 'routes/legacy-redirects.jsx', { id: 'legacy-student-login-2' }),
  route('trainer-login', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-login' }),
  route('trainer_login', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-login-2' }),
  route('profile', 'routes/legacy-redirects.jsx', { id: 'legacy-profile' }),
  route('payment-success', 'routes/legacy-redirects.jsx', { id: 'legacy-payment-success' }),
  route('payment-failed', 'routes/legacy-redirects.jsx', { id: 'legacy-payment-failed' }),
  route('trainer-dashboard', 'routes/legacy-redirects.jsx', { id: 'legacy-trainer-dashboard' }),
  route('*', 'routes/not-found.jsx'),
];
