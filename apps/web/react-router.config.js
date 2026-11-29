/** @type {import('@react-router/dev/config').Config} */
export default {
  appDirectory: 'app',
  // Framework mode with SSR so public pages (courses, blogs, tracks) are crawlable (architecture Q1).
  // Pages are server-rendered from live API data and cached at the CDN (see `headers` exports), rather than prerendered at build time, so catalog changes show up without a rebuild.
  ssr: true,
};
