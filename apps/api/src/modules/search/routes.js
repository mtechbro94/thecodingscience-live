import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { cache, handle } from '../../lib/http.js';

/**
 * Unified full-text search over courses, career tracks and blogs, ranked together (ts_rank on the
 * weighted tsvector columns), with a trigram fallback on titles for typos.
 * @param {{ db: import('knex').Knex }} deps
 */
export function searchRoutes({ db }) {
  const r = Router();
  r.get('/search', cache(120), validate('query', z.object({ q: z.string().trim().min(2).max(100), limit: z.coerce.number().int().min(1).max(50).default(20) })),
    handle(async (_req, res) => {
      const { q, limit } = res.locals.query;
      const { rows } = await db.raw(
        `with query as (select websearch_to_tsquery('english', ?) as tsq, ?::text as raw)
        select * from (
          select 'course' as type, c.slug, c.title, c.summary as snippet,
                 ts_rank(c.search, query.tsq) + similarity(c.title, query.raw) as score
            from courses c, query where c.status = 'published' and (c.search @@ query.tsq or c.title % query.raw)
          union all
          select 'track', t.slug, t.name, t.summary, ts_rank(t.search, query.tsq) + similarity(t.name, query.raw)
            from career_tracks t, query where t.status = 'published' and (t.search @@ query.tsq or t.name % query.raw)
          union all
          select 'blog', b.slug, b.title, b.excerpt, (ts_rank(b.search, query.tsq) + similarity(b.title, query.raw)) * 0.8
            from blogs b, query where b.status = 'published' and (b.search @@ query.tsq or b.title % query.raw)
        ) results order by score desc limit ?`,
        [q, q, limit],
      );
      return { data: rows.map(({ score: _s, ...row }) => row), meta: { q, total: rows.length } };
    }));
  return r;
}
