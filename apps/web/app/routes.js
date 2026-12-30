import { index, layout, prefix, route } from '@react-router/dev/routes';

/** Public pages. */
function publicRoutes() {
  return [
    index('routes/public/home.jsx'),
    route('courses', 'routes/public/courses.jsx'),
    route('courses/:slug', 'routes/public/course-detail.jsx'),
    route('career-tracks/:slug', 'routes/public/track-detail.jsx'),
    route('programs', 'routes/public/programs.jsx'),
    route('services', 'routes/public/services.jsx'),
    route('workshops', 'routes/public/workshops.jsx'),
    route('blog', 'routes/public/blog.jsx'),
    route('blog/:slug', 'routes/public/blog-post.jsx'),
    route('internships', 'routes/public/internships.jsx'),
    route('careers', 'routes/public/careers.jsx'),
    route('about', 'routes/public/about.jsx'),
    route('trainers/:slug', 'routes/public/trainer-detail.jsx'),
    route('contact', 'routes/public/contact.jsx'),
    route('search', 'routes/public/search.jsx'),
    route('privacy', 'routes/public/legal.jsx', { id: 'legal-privacy' }), // one file, three pages: ids must differ
    route('terms', 'routes/public/legal.jsx', { id: 'legal-terms' }), // one file, three pages: ids must differ
    route('refund-policy', 'routes/public/legal.jsx', { id: 'legal-refund' }), // one file, three pages: ids must differ
  ];
}

/**
 * Route config (architecture §4). Public pages, checkout and dashboards are filled in phase by phase;
 * legacy Flask URLs get 301s in routes/legacy-redirects.jsx.
 */
export default [
  layout('components/layout/SiteLayout.jsx', [
    ...publicRoutes(),
    route('hi', 'routes/legacy-redirects.jsx', { id: 'legacy-hi-root' }), // the Hindi site is gone; old links go to the English page
    route('hi/*', 'routes/legacy-redirects.jsx', { id: 'legacy-hi' }),
    route('newsletter/confirm', 'routes/public/newsletter-confirm.jsx'),
    route('verify', 'routes/public/verify.jsx', { id: 'verify-lookup' }),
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
    route('profile', 'routes/trainer/profile.jsx', { id: 'trainer-profile' }),
  ])]),
  ...prefix('admin', [layout('routes/dashboard/admin-layout.jsx', [
    index('routes/admin/overview.jsx'),
    route('payments', 'routes/admin/payments.jsx'),
    route('orders', 'routes/admin/orders.jsx'),
    route('courses/:id', 'routes/admin/course.jsx'),
    ...['users', 'courses', 'tracks', 'combos', 'blog', 'coupons', 'workshops', 'internships', 'positions', 'stories', 'team']
      .map((r) => route(r, 'routes/admin/resource.jsx', { id: `admin-${r}` })),
    route('leads/:id?', 'routes/admin/leads.jsx'),
    route('certificates', 'routes/admin/certificates.jsx'),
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
  route('career-tracks', 'routes/legacy-redirects.jsx', { id: 'legacy-career-tracks' }),
  route('program', 'routes/legacy-redirects.jsx', { id: 'legacy-program' }),
  route('team', 'routes/legacy-redirects.jsx', { id: 'legacy-team' }),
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
