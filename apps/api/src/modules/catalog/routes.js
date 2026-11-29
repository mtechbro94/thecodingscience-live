import { Router } from 'express';
import { z } from 'zod';
import { COURSE_LEVELS, listQuery } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { cache, handle } from '../../lib/http.js';
import { paginate, sortSpec } from '../../lib/paginate.js';
import { renderMarkdown } from '../../lib/markdown.js';
import { catalogRepo } from './repo.js';

const slugParam = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,100}$/) });
const courseList = listQuery.extend({
  level: z.enum(COURSE_LEVELS).optional(),
  featured: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
});

/**
 * Public catalog: courses, career tracks, combo programs (architecture §6 "Public catalog").
 * @param {{ db: import('knex').Knex }} deps
 */
export function catalogRoutes({ db }) {
  const r = Router();
  const repo = catalogRepo(db);

  r.get('/courses', cache(300), validate('query', courseList), handle(async (_req, res) => {
    const f = res.locals.query;
    const [col, dir] = sortSpec(f.sort, { price: 'c.price_paise', title: 'c.title', newest: 'c.created_at' }, ['c.featured', 'desc']);
    return paginate(repo.coursesQuery(f), f, (q) => repo.courseCard(q).orderBy([{ column: col, order: dir }, { column: 'c.id', order: 'desc' }]));
  }));

  // Legacy /course/:id → slug, used by the web app's 301 redirects.
  r.get('/courses/legacy/:id', cache(300), validate('params', z.object({ id: z.coerce.number().int().positive() })), handle(async (_req, res) => {
    const row = (await repo.courseSlugByLegacyId(res.locals.params.id)) ?? (await db('courses').where({ id: res.locals.params.id }).first('slug'));
    if (!row) throw notFound('Course');
    return { data: { slug: row.slug } };
  }));

  r.get('/courses/:slug', cache(300), validate('params', slugParam), handle(async (_req, res) => {
    const course = await repo.courseBySlug(res.locals.params.slug);
    if (!course) throw notFound('Course');
    const [modules, trainer] = await Promise.all([repo.modules(course.id), course.trainer_id ? repo.trainer(course.trainer_id) : null]);
    const { description_md: md, trainer_id: _t, ...rest } = course;
    return { data: { ...rest, description_html: renderMarkdown(md), modules, trainer: trainer ?? null } };
  }));

  r.get('/courses/:slug/reviews', cache(300), validate('params', slugParam), validate('query', listQuery), handle(async (_req, res) => {
    const course = await db('courses').where({ slug: res.locals.params.slug, status: 'published' }).first('id');
    if (!course) throw notFound('Course');
    return paginate(repo.reviewsQuery(course.id), res.locals.query, (q) =>
      q.select('r.id', 'r.rating', 'r.body', 'r.created_at', 'u.name as author').orderBy('r.created_at', 'desc'));
  }));

  r.get('/tracks', cache(300), handle(async () => ({
    data: await repo.trackCard(repo.tracksQuery()).orderBy([{ column: 't.sort_order' }, { column: 't.id' }]),
  })));

  r.get('/tracks/:slug', cache(300), validate('params', slugParam), handle(async (_req, res) => {
    const track = await repo.trackBySlug(res.locals.params.slug);
    if (!track) throw notFound('Career track');
    const { search: _s, cover_media_id: _c, ...rest } = track;
    return { data: { ...rest, courses: await repo.trackCourses(track.id) } };
  }));

  r.get('/combos', cache(300), handle(async () => {
    const combos = await repo.combos();
    const courses = combos.length ? await repo.comboCourses(combos.map((c) => c.id)) : [];
    return {
      data: combos.map((c) => ({ ...c, courses: courses.filter((x) => x.program_id === c.id).map(({ program_id: _p, ...x }) => x) })),
    };
  }));

  return r;
}
