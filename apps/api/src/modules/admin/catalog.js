import { Router } from 'express';
import {
  adminBlogSchema, comboSchema, couponBaseSchema, couponSchema, courseListSchema, courseSchema, idParam,
  internshipSchema, modulesSchema, positionSchema, slugify, storySchema, teamMemberSchema, trackSchema, workshopSchema,
  BLOG_STATUSES, INTERNSHIP_CATEGORIES, PUBLISH_STATUSES,
} from '@tcs/shared';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { notify } from '../../lib/events.js';
import { courseContent } from '../courses/content.js';
import { courseWorkspaceRoutes } from '../courses/workspace.js';
import { boolFilter, columnsFrom, crud, uniqueSlug } from './crud.js';
import { assertMedia } from '../uploads/media.js';

/** URL of a row's attached media. @param {import('knex').Knex} db @param {number} id @param {string} table @param {string} col */
async function mediaUrl(db, id, table, col) {
  const row = await db(`${table} as t`).join('media as m', 'm.id', `t.${col}`).where('t.id', id).first('m.url');
  return row?.url ?? null;
}

/**
 * Admin catalog + content: courses (with modules, recordings, resources), tracks, combos, blogs,
 * coupons, internships, trainer positions, success stories.
 * @param {{ db: import('knex').Knex }} deps
 */
export function adminCatalogRoutes({ db }) {
  const r = Router();
  const content = courseContent(db);

  /** Slug: an explicit one must be free (409 otherwise); on create it defaults to a unique slug from the title. */
  const withSlug = async (/** @type {string} */ table, /** @type {Record<string, any>} */ b, /** @type {{ id?: number }} */ ctx, /** @type {string} */ titleKey) => {
    if (b.slug) {
      const taken = await db(table).where({ slug: b.slug }).modify((q) => { if (ctx.id) q.whereNot('id', ctx.id); }).first('id');
      if (taken) throw new AppError('conflict', 'That slug is already used', { slug: ['That slug is already used'] });
      return b.slug;
    }
    if (!ctx.id && b[titleKey]) return uniqueSlug(db, table, slugify(b[titleKey]));
    return undefined;
  };

  /** @param {number | null | undefined} trainerId */
  async function assertTrainer(trainerId) {
    if (trainerId == null) return;
    const t = await db('users').where({ id: trainerId, role: 'trainer' }).first('id');
    if (!t) throw new AppError('validation_failed', 'Pick a trainer account', { trainerId: ['Pick a trainer account'] });
  }

  // ---- Courses ----
  crud(r, db, {
    path: '/admin/courses', table: 'courses',
    columns: ['id', 'slug', 'title', 'summary', 'description_md', 'duration', 'level', 'price_paise', 'trainer_id', 'status', 'featured', 'cover_media_id',
      'outcomes', 'prerequisites', 'tools', 'projects', 'mode', 'schedule', 'next_batch_at', 'seats_left', 'certificate', 'faq_md',
      'original_price_paise', 'audience', 'preview_url', 'brochure_url', 'created_at', 'updated_at'],
    schema: courseSchema,
    search: ['title', 'slug'],
    filters: { status: z.enum(PUBLISH_STATUSES).optional(), trainerId: z.coerce.number().int().optional() },
    sort: { title: 'title', price: 'price_paise', created: 'created_at', updated: 'updated_at' },
    async toRow(b, ctx) {
      await assertTrainer(b.trainerId);
      await assertMedia(db, b.coverMediaId, 'cover', { id: ctx.actorId, role: 'admin' }, 'coverMediaId');
      return columnsFrom({ ...b, slug: await withSlug('courses', b, ctx, 'title') });
    },
    async detail(id) {
      const [data, students] = await Promise.all([
        content.load(id),
        db('enrollments').where({ course_id: id, status: 'active' }).count({ n: '*' }).first(),
      ]);
      return { ...data, students: Number(students?.n ?? 0), cover_url: await mediaUrl(db, id, 'courses', 'cover_media_id') };
    },
  });

  r.put('/admin/courses/:id/modules', validate('params', idParam), validate('body', modulesSchema), handle(async (_req, res) => {
    const id = res.locals.params.id;
    if (!(await db('courses').where({ id }).first('id'))) throw notFound('Course');
    /** @type {any[]} */
    const modules = await db.transaction(async (trx) => {
      await trx('course_modules').where({ course_id: id }).del();
      const rows = res.locals.body.modules.map((/** @type {{title:string, lessons:string[]}} */ m, /** @type {number} */ i) => ({ course_id: id, position: i + 1, title: m.title, lessons: JSON.stringify(m.lessons) }));
      if (!rows.length) return [];
      return /** @type {Promise<any[]>} */ (trx('course_modules').insert(rows).returning(['id', 'position', 'title', 'lessons']));
    });
    await audit(db, { actorId: res.locals.user.id, action: 'courses.modules', entity: 'courses', entityId: id, diff: { count: modules.length } });
    return { data: modules };
  }));

  r.use(courseWorkspaceRoutes({ db, prefix: '/admin/courses', canManage: async () => true }));

  // ---- Career tracks + combos (with ordered course lists) ----
  /** @param {'career_track_courses' | 'combo_program_courses'} join @param {'track_id' | 'program_id'} key */
  const courseList = (join, key) => async (/** @type {number} */ id) => ({
    courses: await db(`${join} as j`).join('courses as c', 'c.id', 'j.course_id').where(`j.${key}`, id).orderBy('j.position')
      .select('c.id', 'c.slug', 'c.title', 'c.status', 'j.position', ...(join === 'career_track_courses' ? ['j.is_required'] : [])),
  });

  crud(r, db, {
    path: '/admin/tracks', table: 'career_tracks',
    columns: ['id', 'slug', 'name', 'summary', 'description', 'duration', 'price_paise', 'original_price_paise', 'badge', 'outcomes', 'requirements', 'is_featured', 'status', 'sort_order', 'cover_media_id', 'brochure_url', 'created_at', 'updated_at'],
    schema: trackSchema, search: ['name', 'slug'], filters: { status: z.enum(PUBLISH_STATUSES).optional() },
    sort: { name: 'name', sort_order: 'sort_order', created: 'created_at' }, defaultSort: ['sort_order', 'asc'],
    async toRow(b, ctx) {
      await assertMedia(db, b.coverMediaId, 'cover', { id: ctx.actorId, role: 'admin' }, 'coverMediaId');
      return columnsFrom({ ...b, slug: await withSlug('career_tracks', b, ctx, 'name') });
    },
    detail: async (id) => ({ ...(await courseList('career_track_courses', 'track_id')(id)), cover_url: await mediaUrl(db, id, 'career_tracks', 'cover_media_id') }),
  });

  crud(r, db, {
    path: '/admin/combos', table: 'combo_programs',
    columns: ['id', 'slug', 'name', 'description', 'price_paise', 'original_price_paise', 'badge', 'status', 'sort_order', 'created_at', 'updated_at'],
    schema: comboSchema, search: ['name', 'slug'], filters: { status: z.enum(PUBLISH_STATUSES).optional() },
    sort: { name: 'name', sort_order: 'sort_order', created: 'created_at' }, defaultSort: ['sort_order', 'asc'],
    toRow: async (b, ctx) => columnsFrom({ ...b, slug: await withSlug('combo_programs', b, ctx, 'name') }),
    detail: courseList('combo_program_courses', 'program_id'),
  });

  for (const [path, join, key] of /** @type {const} */ ([
    ['/admin/tracks', 'career_track_courses', 'track_id'],
    ['/admin/combos', 'combo_program_courses', 'program_id'],
  ])) {
    r.put(`${path}/:id/courses`, validate('params', idParam), validate('body', courseListSchema), handle(async (_req, res) => {
      const id = res.locals.params.id;
      const parent = join === 'career_track_courses' ? 'career_tracks' : 'combo_programs';
      if (!(await db(parent).where({ id }).first('id'))) throw notFound();
      /** @type {{ courseId: number, isRequired: boolean }[]} */
      const items = res.locals.body.courses;
      const ids = [...new Set(items.map((c) => c.courseId))];
      const found = await db('courses').whereIn('id', ids).pluck('id');
      if (found.length !== ids.length) throw new AppError('validation_failed', 'Some courses do not exist', { courses: ['Some courses do not exist'] });
      await db.transaction(async (trx) => {
        await trx(join).where({ [key]: id }).del();
        const seen = new Set();
        const rows = items.filter((c) => !seen.has(c.courseId) && seen.add(c.courseId)).map((c, i) => ({
          [key]: id, course_id: c.courseId, position: i + 1, ...(join === 'career_track_courses' ? { is_required: c.isRequired } : {}),
        }));
        if (rows.length) await trx(join).insert(rows);
      });
      await audit(db, { actorId: res.locals.user.id, action: `${parent}.courses`, entity: parent, entityId: id, diff: { courseIds: ids } });
      return { data: await courseList(join, key)(id) };
    }));
  }

  // ---- Blogs (admins publish, including trainer drafts sent for review) ----
  crud(r, db, {
    path: '/admin/blogs', table: 'blogs',
    columns: ['id', 'slug', 'title', 'excerpt', 'content_md', 'author_id', 'status', 'published_at', 'cover_media_id', 'created_at', 'updated_at'],
    schema: adminBlogSchema, search: ['title', 'slug'],
    filters: { status: z.enum(BLOG_STATUSES).optional(), authorId: z.coerce.number().int().optional() },
    sort: { title: 'title', published: 'published_at', updated: 'updated_at', created: 'created_at' }, defaultSort: ['updated_at', 'desc'],
    async toRow(b, ctx) {
      await assertMedia(db, b.coverMediaId, 'cover', { id: ctx.actorId, role: 'admin' }, 'coverMediaId');
      const row = columnsFrom({ ...b, slug: await withSlug('blogs', b, ctx, 'title') });
      if (b.status === 'published' && !ctx.existing?.published_at) row.published_at = db.fn.now();
      if (!ctx.id) row.author_id = ctx.actorId;
      return row;
    },
    async afterWrite(row, _b, ctx) {
      // Tell a trainer when their post goes live.
      if (row.status === 'published' && ctx.existing && ctx.existing.status !== 'published' && row.author_id && row.author_id !== ctx.actorId) {
        await notify(db, [row.author_id], 'blog.published', { blogId: row.id, title: row.title, slug: row.slug });
      }
    },
    detail: async (id) => ({
      ...(await db('blogs as b').leftJoin('users as u', 'u.id', 'b.author_id').where('b.id', id).first('u.name as author_name', 'u.role as author_role')),
      cover_url: await mediaUrl(db, id, 'blogs', 'cover_media_id'),
    }),
  });

  // ---- Coupons ----
  crud(r, db, {
    path: '/admin/coupons', table: 'coupons',
    columns: ['id', 'code', 'type', 'value', 'min_purchase_paise', 'max_uses', 'valid_from', 'valid_until', 'is_active', 'created_at'],
    listExtras: [db.raw('(select count(*)::int from coupon_redemptions cr where cr.coupon_id = coupons.id) as uses')],
    detail: async (id) => ({ uses: Number((await db('coupon_redemptions').where({ coupon_id: id }).count({ n: '*' }).first())?.n ?? 0) }),
    schema: couponBaseSchema, createSchema: couponSchema, search: ['code'], filters: { isActive: boolFilter },
    sort: { code: 'code', created: 'created_at' },
    toRow(b, ctx) {
      const type = b.type ?? ctx.existing?.type;
      const value = b.value ?? ctx.existing?.value;
      if (type === 'pct' && value > 100) throw new AppError('validation_failed', 'A percentage cannot be over 100', { value: ['A percentage cannot be over 100'] });
      return columnsFrom(b);
    },
  });

  // ---- Careers ----
  crud(r, db, {
    path: '/admin/internships', table: 'internships',
    columns: ['id', 'title', 'description', 'duration', 'skills', 'category', 'external_form_url', 'is_active', 'created_at', 'updated_at'],
    schema: internshipSchema, search: ['title'], filters: { category: z.enum(INTERNSHIP_CATEGORIES).optional(), isActive: boolFilter },
    toRow: (b) => columnsFrom(b),
  });

  crud(r, db, {
    path: '/admin/workshops', table: 'workshops',
    columns: ['id', 'title', 'description', 'poster_media_id', 'event_date', 'time_slot', 'mode', 'fee_label', 'registration_url', 'is_active', 'sort_order', 'created_at', 'updated_at'],
    schema: workshopSchema, search: ['title'], filters: { isActive: boolFilter },
    sort: { sort_order: 'sort_order', created: 'created_at' }, defaultSort: ['sort_order', 'asc'],
    async toRow(b, ctx) {
      await assertMedia(db, b.posterMediaId, 'cover', { id: ctx.actorId, role: 'admin' }, 'posterMediaId');
      return columnsFrom(b);
    },
    detail: async (id) => ({ poster_url: await mediaUrl(db, id, 'workshops', 'poster_media_id') }),
  });

  crud(r, db, {
    path: '/admin/positions', table: 'trainer_positions',
    columns: ['id', 'title', 'description', 'expertise_required', 'min_experience', 'location', 'employment_type', 'stipend_info', 'application_url', 'is_active', 'created_at', 'updated_at'],
    schema: positionSchema, search: ['title', 'location'], filters: { isActive: boolFilter },
    toRow: (b) => columnsFrom(b),
  });

  crud(r, db, {
    path: '/admin/stories', table: 'success_stories',
    columns: ['id', 'name', 'title', 'body', 'rating', 'is_active', 'sort_order', 'photo_media_id', 'created_at'],
    schema: storySchema, search: ['name', 'title'], filters: { isActive: boolFilter },
    sort: { sort_order: 'sort_order', created: 'created_at' }, defaultSort: ['sort_order', 'asc'],
    async toRow(b, ctx) {
      await assertMedia(db, b.photoMediaId, 'story', { id: ctx.actorId, role: 'admin' }, 'photoMediaId');
      return columnsFrom(b);
    },
    detail: async (id) => ({ photo_url: await mediaUrl(db, id, 'success_stories', 'photo_media_id') }),
  });

  crud(r, db, {
    path: '/admin/team', table: 'team_members',
    columns: ['id', 'slug', 'name', 'specialization', 'expertise', 'user_id', 'is_active', 'sort_order', 'photo_media_id', 'created_at'],
    listExtras: [db.raw('(select name from users u where u.id = team_members.user_id) as user_name')],
    schema: teamMemberSchema, search: ['name', 'slug', 'specialization'], filters: { isActive: boolFilter },
    sort: { sort_order: 'sort_order', created: 'created_at' }, defaultSort: ['sort_order', 'asc'],
    async toRow(b, ctx) {
      await assertTrainer(b.userId);
      if (b.userId != null) {
        const linked = await db('team_members').where({ user_id: b.userId }).modify((q) => { if (ctx.id) q.whereNot('id', ctx.id); }).first('id');
        if (linked) throw new AppError('conflict', 'That trainer is already linked to another team card', { userId: ['That trainer is already linked to another team card'] });
      }
      await assertMedia(db, b.photoMediaId, 'team', { id: ctx.actorId, role: 'admin' }, 'photoMediaId');
      return columnsFrom({ ...b, slug: await withSlug('team_members', b, ctx, 'name') });
    },
    detail: async (id) => ({ photo_url: await mediaUrl(db, id, 'team_members', 'photo_media_id') }),
  });

  return r;
}
