import { Router } from 'express';
import { env } from '../../config/env.js';
import { handle } from '../../lib/http.js';

const STATIC_PATHS = ['/', '/courses', '/programs', '/services', '/workshops', '/blog', '/internships', '/careers', '/about', '/contact', '/privacy', '/terms', '/refund-policy'];
const PRIVATE_PATHS = ['/admin', '/dashboard', '/trainer', '/checkout', '/login', '/forgot-password', '/reset-password', '/api'];
const ROBOTS_AGENTS = ['GPTBot', 'ClaudeBot', 'PerplexityBot', '*'];
const xmlEscape = (/** @type {string} */ s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c] ?? c);

/** Root-level platform routes: robots.txt and a canonical sitemap generated from the database. @param {{ db: import('knex').Knex }} deps */
export function platformRoutes({ db }) {
  const r = Router();

  r.get('/robots.txt', (_req, res) => {
    const blocks = ROBOTS_AGENTS.map((agent) => [
      `User-agent: ${agent}`,
      'Allow: /',
      ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
    ].join('\n'));
    res.type('text/plain').send([...blocks, `Sitemap: ${env.WEB_ORIGIN}/sitemap.xml`, ''].join('\n\n'));
  });

  r.get('/sitemap.xml', handle(async (_req, res) => {
    const [courses, tracks, blogs, trainers] = await Promise.all([
      db('courses').where({ status: 'published' }).select('slug', 'updated_at'),
      db('career_tracks').where({ status: 'published' }).select('slug', 'updated_at'),
      db('blogs').where({ status: 'published' }).select('slug', 'updated_at'),
      db('team_members').where({ is_active: true }).whereNotNull('slug').select('slug', 'updated_at'),
    ]);
    /** @type {{ path: string, lastmod?: Date }[]} */
    const entries = [
      ...STATIC_PATHS.map((path) => ({ path })),
      ...courses.map((c) => ({ path: `/courses/${c.slug}`, lastmod: c.updated_at })),
      ...tracks.map((t) => ({ path: `/career-tracks/${t.slug}`, lastmod: t.updated_at })),
      ...blogs.map((b) => ({ path: `/blog/${b.slug}`, lastmod: b.updated_at })),
      ...trainers.map((t) => ({ path: `/trainers/${t.slug}`, lastmod: t.updated_at })),
    ];
    const urls = entries.map((e) => [
      '  <url>',
      `    <loc>${xmlEscape(`${env.WEB_ORIGIN}${e.path}`)}</loc>`,
      ...(e.lastmod ? [`    <lastmod>${new Date(e.lastmod).toISOString()}</lastmod>`] : []),
      '  </url>',
    ].join('\n'));
    res.set('Cache-Control', 'public, max-age=3600');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    );
  }));

  return r;
}
