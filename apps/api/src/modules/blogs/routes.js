import { Router } from 'express';
import { z } from 'zod';
import { listQuery } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { cache, handle } from '../../lib/http.js';
import { paginate } from '../../lib/paginate.js';
import { renderMarkdown } from '../../lib/markdown.js';
import { reqLocale, translate, translateOne } from '../../lib/translate.js';

/** Public blog reads. @param {{ db: import('knex').Knex }} deps */
export function blogRoutes({ db }) {
  const r = Router();

  const base = () =>
    db('blogs as b').leftJoin('users as u', 'u.id', 'b.author_id').where('b.status', 'published');
  const card = (/** @type {import('knex').Knex.QueryBuilder} */ q) =>
    q.select('b.id', 'b.slug', 'b.title', 'b.excerpt', 'b.published_at', 'u.name as author',
      db.raw('(select url from media m where m.id = b.cover_media_id) as cover_url'));

  r.get('/blogs', cache(300), validate('query', listQuery), handle(async (req, res) => {
    const f = res.locals.query;
    const q = base();
    if (f.q) q.whereRaw(`b.search @@ websearch_to_tsquery('english', ?)`, [f.q]);
    const page = await paginate(q, f, (x) => card(x).orderBy('b.published_at', 'desc'));
    await translate(db, 'blog', page.data, reqLocale(req));
    return page;
  }));

  r.get('/blogs/:slug', cache(300), validate('params', z.object({ slug: z.string().max(200) })), handle(async (req, res) => {
    const post = await translateOne(db, 'blog', await card(base()).select('b.content_md', 'b.updated_at').where('b.slug', res.locals.params.slug).first(), reqLocale(req));
    if (!post) throw notFound('Post');
    const { content_md: md, ...rest } = post;
    return { data: { ...rest, content_html: renderMarkdown(md) } };
  }));

  return r;
}
