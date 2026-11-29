/** @type {import('@react-router/dev/config').Config} */
export default {
  appDirectory: 'app',
  // Framework mode with SSR so public pages (courses, blogs, tracks) are crawlable (architecture Q1).
  // Static marketing pages are also prerendered at build time.
  ssr: true,
  prerender: ['/'],
};
