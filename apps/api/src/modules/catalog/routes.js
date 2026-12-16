import { Router } from 'express';
import { z } from 'zod';
import QRCode from 'qrcode';
import { COURSE_LEVELS, listQuery, parseFaq } from '@tcs/shared';
import { env } from '../../config/env.js';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { cache, handle } from '../../lib/http.js';
import { paginate, sortSpec } from '../../lib/paginate.js';
import { renderMarkdown } from '../../lib/markdown.js';
import { catalogRepo } from './repo.js';
import { classesService } from '../classes/service.js';
import { reqLocale, translate, translateOne } from '../../lib/translate.js';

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

  r.get('/courses', cache(300), validate('query', courseList), handle(async (req, res) => {
    const f = res.locals.query;
    const [col, dir] = sortSpec(f.sort, { price: 'c.price_paise', title: 'c.title', newest: 'c.created_at' }, ['c.featured', 'desc']);
    const page = await paginate(repo.coursesQuery(f), f, (q) => repo.courseCard(q).orderBy([{ column: col, order: dir }, { column: 'c.id', order: 'desc' }]));
    await translate(db, 'course', page.data, reqLocale(req));
    return page;
  }));

  // Legacy /course/:id → slug, used by the web app's 301 redirects.
  r.get('/courses/legacy/:id', cache(300), validate('params', z.object({ id: z.coerce.number().int().positive() })), handle(async (_req, res) => {
    const row = (await repo.courseSlugByLegacyId(res.locals.params.id)) ?? (await db('courses').where({ id: res.locals.params.id, status: 'published' }).first('slug'));
    if (!row) throw notFound('Course');
    return { data: { slug: row.slug } };
  }));

  r.get('/courses/:slug', cache(300), validate('params', slugParam), handle(async (req, res) => {
    const course = await translateOne(db, 'course', await repo.courseBySlug(res.locals.params.slug), reqLocale(req));
    if (!course) throw notFound('Course');
    const [modules, trainer, batches] = await Promise.all([repo.modules(course.id), course.trainer_id ? repo.trainer(course.trainer_id) : null, classesService(db).openBatches(course.id)]);
    const { description_md: md, trainer_id: _t, faq_md: faq, ...rest } = course;
    // A batch date in the past isn't news; hide it until the admin sets the next one.
    if (rest.next_batch_at && new Date(rest.next_batch_at) < new Date()) rest.next_batch_at = null;
    return { data: { ...rest, description_html: renderMarkdown(md), faqs: parseFaq(faq), modules, batches, trainer: trainer ?? null } };
  }));

  // Public certificate verification (employers open /verify/:code on the website). No caching so revocations apply immediately.
  r.get('/certificates/:code', validate('params', z.object({ code: z.string().trim().regex(/^[A-Za-z0-9-]{6,32}$/) })), handle(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const cert = await classesService(db).certificateByCode(res.locals.params.code);
    if (!cert) throw notFound('Certificate');
    const valid = !cert.revoked_at;
    const qr_data_url = valid
      ? await QRCode.toDataURL(`${env.WEB_ORIGIN}/verify/${cert.code}`, { margin: 1, width: 160, color: { dark: '#071A4B', light: '#FCFBF6' } })
      : null;
    return { data: { ...cert, valid, qr_data_url } };
  }));

  r.get('/courses/:slug/reviews', cache(300), validate('params', slugParam), validate('query', listQuery), handle(async (_req, res) => {
    const course = await db('courses').where({ slug: res.locals.params.slug, status: 'published' }).first('id');
    if (!course) throw notFound('Course');
    return paginate(repo.reviewsQuery(course.id), res.locals.query, (q) =>
      q.select('r.id', 'r.rating', 'r.body', 'r.created_at', 'u.name as author').orderBy('r.created_at', 'desc'));
  }));

  r.get('/tracks', cache(300), handle(async (req) => ({
    data: await translate(db, 'track', await repo.trackCard(repo.tracksQuery()).orderBy([{ column: 't.sort_order' }, { column: 't.id' }]), reqLocale(req)),
  })));

  r.get('/tracks/:slug', cache(300), validate('params', slugParam), handle(async (req, res) => {
    const locale = reqLocale(req);
    const track = await translateOne(db, 'track', await repo.trackBySlug(res.locals.params.slug), locale);
    if (!track) throw notFound('Career track');
    const { search: _s, cover_media_id: _c, ...rest } = track;
    return { data: { ...rest, courses: await translate(db, 'course', await repo.trackCourses(track.id), locale) } };
  }));

  r.get('/combos', cache(300), handle(async (req) => {
    const locale = reqLocale(req);
    const combos = await translate(db, 'combo', await repo.combos(), locale);
    const courses = combos.length ? await translate(db, 'course', await repo.comboCourses(combos.map((c) => c.id)), locale) : [];
    return {
      data: combos.map((c) => ({ ...c, courses: courses.filter((x) => x.program_id === c.id).map(({ program_id: _p, ...x }) => x) })),
    };
  }));

  return r;
}
