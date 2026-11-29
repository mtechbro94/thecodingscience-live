import { Router } from 'express';
import { LOCALES, DEFAULT_LOCALE } from '@tcs/shared';
import { env } from '../../config/env.js';
import { handle } from '../../lib/http.js';

const STATIC_PATHS = ['/', '/courses', '/programs', '/blog', '/internships', '/careers', '/about', '/contact', '/privacy', '/terms', '/refund-policy'];
const xmlEscape = (/** @type {string} */ s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c] ?? c);

/** Root-level platform routes: robots.txt and a sitemap generated from the database. @param {{ db: import('knex').Knex }} deps */
export function platformRoutes({ db }) {
  const r = Router();

  r.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      ['User-agent: *', 'Disallow: /admin', 'Disallow: /dashboard', 'Disallow: /trainer', 'Disallow: /checkout', 'Disallow: /login', `Sitemap: ${env.WEB_ORIGIN}/sitemap.xml`, ''].join('\n'),
    );
  });

  r.get('/sitemap.xml', handle(async (_req, res) => {
    const [courses, tracks, blogs] = await Promise.all([
      db('courses').where({ status: 'published' }).select('slug', 'updated_at'),
      db('career_tracks').where({ status: 'published' }).select('slug', 'updated_at'),
      db('blogs').where({ status: 'published' }).select('slug', 'updated_at'),
    ]);
    /** @type {{ path: string, lastmod?: Date }[]} */
    const entries = [
      ...STATIC_PATHS.map((path) => ({ path })),
      ...courses.map((c) => ({ path: `/courses/${c.slug}`, lastmod: c.updated_at })),
      ...tracks.map((t) => ({ path: `/career-tracks/${t.slug}`, lastmod: t.updated_at })),
      ...blogs.map((b) => ({ path: `/blog/${b.slug}`, lastmod: b.updated_at })),
    ];
    // Every locale is listed with hreflang alternates; English has no prefix.
    const loc = (/** @type {string} */ l, /** @type {string} */ p) => `${env.WEB_ORIGIN}${l === DEFAULT_LOCALE ? '' : `/${l}`}${p === '/' && l !== DEFAULT_LOCALE ? '' : p}`;
    const urls = entries.flatMap((e) => LOCALES.map((l) => [
      '  <url>',
      `    <loc>${xmlEscape(loc(l, e.path))}</loc>`,
      ...(e.lastmod ? [`    <lastmod>${new Date(e.lastmod).toISOString()}</lastmod>`] : []),
      ...LOCALES.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${xmlEscape(loc(alt, e.path))}"/>`),
      '  </url>',
    ].join('\n')));
    res.set('Cache-Control', 'public, max-age=3600');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    );
  }));

  return r;
}
