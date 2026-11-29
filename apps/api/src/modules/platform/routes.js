import { Router } from 'express';
import { env } from '../../config/env.js';

/** Root-level platform routes. sitemap.xml is generated from the catalog in the catalog phase. */
export function platformRoutes() {
  const r = Router();
  r.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      ['User-agent: *', 'Disallow: /admin', 'Disallow: /dashboard', 'Disallow: /trainer', 'Disallow: /checkout', `Sitemap: ${env.WEB_ORIGIN}/sitemap.xml`, ''].join('\n'),
    );
  });
  return r;
}
