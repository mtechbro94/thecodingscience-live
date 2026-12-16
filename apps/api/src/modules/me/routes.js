import { Router } from 'express';
import { z } from 'zod';
import { avatarSchema, batchChoiceSchema, idParam, listQuery, profileSchema, progressSchema, reviewSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireAuth, requireRole } from '../../middleware/requireRole.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { paginate } from '../../lib/paginate.js';
import { publish } from '../../lib/events.js';
import { courseContent } from '../courses/content.js';
import { assertMedia } from '../uploads/media.js';
import { classesService } from '../classes/service.js';

const ITEM_TITLE = `coalesce(
  (select title from courses where o.item_type = 'course' and id = o.item_id),
  (select name from career_tracks where o.item_type = 'career_track' and id = o.item_id),
  (select name from combo_programs where o.item_type = 'combo' and id = o.item_id)) as item_title`;

/**
 * Student self-service (architecture §6 "Student"). Profile + notifications work for every role;
 * course content, progress, reviews and orders are student-only.
 * @param {{ db: import('knex').Knex }} deps
 */
export function meRoutes({ db }) {
  const r = Router();
  const content = courseContent(db);
  const classes = classesService(db);
  const student = requireRole('student');

  /** @param {number} userId */
  const enrolledCourses = (userId) =>
    db('enrollments as e').join('courses as c', 'c.id', 'e.course_id')
      .where({ 'e.user_id': userId, 'e.status': 'active' })
      .orderBy('e.enrolled_at', 'desc')
      .select('c.id', 'c.slug', 'c.title', 'c.summary', 'c.level', 'c.duration', 'e.enrolled_at', 'e.progress',
        db.raw('(select url from media m where m.id = c.cover_media_id) as cover_url'),
        db.raw('(select array_agg(id::int order by position, id) from course_recordings cr where cr.course_id = c.id) as recording_ids'));

  /** @param {number} userId @param {number} courseId */
  const enrollment = (userId, courseId) => db('enrollments').where({ user_id: userId, course_id: courseId, status: 'active' }).first();

  r.get('/me/dashboard', student, handle(async (_req, res) => {
    const userId = res.locals.user.id;
    const [courses, orders, unread, announcements, sessions, certificates] = await Promise.all([
      enrolledCourses(userId),
      db('orders as o').where('o.user_id', userId).orderBy('o.created_at', 'desc').limit(5)
        .select('o.id', 'o.item_type', 'o.total_paise', 'o.status', 'o.created_at', db.raw(ITEM_TITLE)),
      db('notifications').where({ user_id: userId }).whereNull('read_at').count({ n: '*' }).first(),
      db('course_announcements as a').join('enrollments as e', function joinEnrolled() {
        this.on('e.course_id', 'a.course_id').andOn('e.user_id', db.raw('?', [userId]));
      }).join('courses as c', 'c.id', 'a.course_id').where('e.status', 'active')
        .orderBy('a.created_at', 'desc').limit(5)
        .select('a.id', 'a.title', 'a.body', 'a.created_at', 'c.id as course_id', 'c.title as course_title'),
      classes.studentSessions(userId, { days: 14, limit: 5 }),
      db('certificates as k')
        .leftJoin('courses as c', 'c.id', 'k.course_id')
        .leftJoin('career_tracks as tr', 'tr.id', 'k.track_id')
        .where('k.user_id', userId)
        .whereNull('k.revoked_at')
        .orderBy('k.issued_at', 'desc')
        .select('k.code', 'k.kind', db.raw('coalesce(k.title, c.title, tr.name) as title'), 'k.issued_at'),
    ]);
    return {
      data: {
        courses: courses.map(({ progress, recording_ids: ids, ...c }) => {
          const total = ids?.length ?? 0;
          const done = content.completed(progress, ids ?? []).length;
          return { ...c, recordings: total, completed: done, progress_pct: total ? Math.round((done / total) * 100) : 0 };
        }),
        orders,
        unreadNotifications: Number(unread?.n ?? 0),
        announcements,
        sessions,
        certificates,
      },
    };
  }));

  r.get('/me/profile', requireAuth, handle(async (_req, res) => ({
    data: await db('users as u').where('u.id', res.locals.user.id)
      .first('u.id', 'u.email', 'u.name', 'u.phone', 'u.role', 'u.locale', db.raw('(select url from media m where m.id = u.avatar_media_id) as avatar_url')),
  })));

  r.patch('/me/profile', requireAuth, validate('body', profileSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    /** @type {Record<string, unknown>} */
    const patch = {};
    if (b.name !== undefined) patch.name = b.name;
    if (b.phone !== undefined) patch.phone = b.phone || null;
    if (b.locale !== undefined) patch.locale = b.locale;
    if (!Object.keys(patch).length) throw new AppError('bad_request', 'Nothing to update');
    const [user] = await db('users').where({ id: res.locals.user.id }).update(patch).returning(['id', 'email', 'name', 'phone', 'role', 'locale']);
    return { data: user };
  }));

  r.post('/me/avatar', requireAuth, validate('body', avatarSchema), handle(async (_req, res) => {
    const { mediaId } = res.locals.body;
    await assertMedia(db, mediaId, 'avatar', res.locals.user, 'mediaId');
    await db('users').where({ id: res.locals.user.id }).update({ avatar_media_id: mediaId });
    const m = mediaId ? await db('media').where({ id: mediaId }).first('url') : null;
    return { data: { avatarUrl: m?.url ?? null } };
  }));

  r.get('/me/courses/:id', student, validate('params', idParam), handle(async (_req, res) => {
    const userId = res.locals.user.id;
    const courseId = res.locals.params.id;
    const e = await enrollment(userId, courseId);
    if (!e) throw new AppError('forbidden', 'You are not enrolled in this course');
    const course = await db('courses as c').leftJoin('users as u', 'u.id', 'c.trainer_id').where('c.id', courseId)
      .first('c.id', 'c.slug', 'c.title', 'c.summary', 'c.duration', 'c.level', 'c.certificate as certificate_offered', 'u.name as trainer_name');
    if (!course) throw notFound('Course');
    const data = await content.load(courseId);
    const completed = content.completed(e.progress, data.recordings.map((/** @type {{id:number}} */ x) => x.id));
    const [review, batchRow, sessions, certificate, openBatches] = await Promise.all([
      db('course_reviews').where({ course_id: courseId, user_id: userId }).first('rating', 'body', 'status'),
      e.batch_id ? db('course_batches').where({ id: e.batch_id }).first('id', 'name', 'starts_at', 'schedule', 'mode', 'status') : null,
      e.batch_id ? classes.studentSessions(userId, { courseId, limit: 50 }) : [],
      db('certificates').where({ user_id: userId, course_id: courseId, kind: 'course' }).whereNull('revoked_at').first('code', 'issued_at'),
      e.batch_id ? [] : classes.openBatches(courseId),
    ]);
    return {
      data: {
        ...course, ...data, completed, enrolledAt: e.enrolled_at, myReview: review ?? null,
        batch: batchRow ?? null, sessions, certificate: certificate ?? null, openBatches,
      },
    };
  }));

  r.put('/me/courses/:id/progress', student, validate('params', idParam), validate('body', progressSchema), handle(async (_req, res) => {
    const userId = res.locals.user.id;
    const courseId = res.locals.params.id;
    const { recordingId, done } = res.locals.body;
    const progress = await db.transaction(async (trx) => {
      const e = await trx('enrollments').where({ user_id: userId, course_id: courseId, status: 'active' }).forUpdate().first();
      if (!e) throw new AppError('forbidden', 'You are not enrolled in this course');
      const rec = await trx('course_recordings').where({ id: recordingId, course_id: courseId }).first('id');
      if (!rec) throw notFound('Recording');
      const set = new Set(Array.isArray(e.progress?.completed) ? e.progress.completed : []);
      if (done) set.add(recordingId); else set.delete(recordingId);
      const next = { ...(e.progress ?? {}), completed: [...set], lastRecordingId: recordingId };
      await trx('enrollments').where({ id: e.id }).update({ progress: JSON.stringify(next) });
      return next;
    });
    // Watching every recording completes the course; issue the certificate if the course offers one.
    let certificate = null;
    if (done) {
      const set = new Set(progress.completed);
      const ids = await db('course_recordings').where({ course_id: courseId }).pluck('id');
      const course = await db('courses').where({ id: courseId }).first('certificate');
      if (course?.certificate && ids.length && ids.every((/** @type {number} */ id) => set.has(Number(id)))) {
        certificate = (await classes.issueCertificate({ userId, courseId })).certificate;
      }
    }
    return { data: { completed: progress.completed, certificate: certificate ? { code: certificate.code, issued_at: certificate.issued_at } : undefined } };
  }));

  // A student enrolled without a batch (free grant, import, bundle) picks one; or moves while seats allow.
  r.put('/me/courses/:id/batch', student, validate('params', idParam), validate('body', batchChoiceSchema), handle(async (_req, res) => {
    const userId = res.locals.user.id;
    const courseId = res.locals.params.id;
    const result = await db.transaction(async (trx) => {
      const e = await trx('enrollments').where({ user_id: userId, course_id: courseId, status: 'active' }).forUpdate().first();
      if (!e) throw new AppError('forbidden', 'You are not enrolled in this course');
      if (e.batch_id) throw new AppError('conflict', 'You already have a batch. Contact us to change it.');
      const b = await classes.assertJoinable(trx, res.locals.body.batchId, courseId, userId);
      await trx('enrollments').where({ id: e.id }).update({ batch_id: b.id });
      return { id: b.id, name: b.name };
    });
    return { data: result };
  }));

  r.post('/courses/:slug/reviews', student, validate('params', z.object({ slug: z.string().max(100) })), validate('body', reviewSchema), handle(async (_req, res) => {
    const userId = res.locals.user.id;
    const course = await db('courses').where({ slug: res.locals.params.slug }).first('id', 'title');
    if (!course) throw notFound('Course');
    if (!(await enrollment(userId, course.id))) throw new AppError('forbidden', 'Only enrolled students can review this course');
    const { rating, body } = res.locals.body;
    // Editing a review sends it back to moderation.
    const [review] = await db('course_reviews')
      .insert({ course_id: course.id, user_id: userId, rating, body: body || null, status: 'pending' })
      .onConflict(['course_id', 'user_id']).merge({ rating, body: body || null, status: 'pending', created_at: db.fn.now() })
      .returning(['id', 'rating', 'body', 'status']);
    publish('review.pending', ['role:admin'], { reviewId: review.id, courseTitle: course.title });
    res.status(201);
    return { data: review };
  }));

  r.get('/me/orders', student, validate('query', listQuery), handle(async (_req, res) => {
    const base = db('orders as o').where('o.user_id', res.locals.user.id);
    return paginate(base, res.locals.query, (q) => q.select(
      'o.id', 'o.item_type', 'o.subtotal_paise', 'o.discount_paise', 'o.total_paise', 'o.status', 'o.created_at', 'o.paid_at',
      db.raw(ITEM_TITLE),
      db.raw('(select method from payments p where p.order_id = o.id order by p.id desc limit 1) as method'),
      db.raw('(select status from payments p where p.order_id = o.id order by p.id desc limit 1) as payment_status'),
    ).orderBy('o.created_at', 'desc'));
  }));

  r.get('/me/notifications', requireAuth, validate('query', listQuery.extend({ unread: z.stringbool().optional() })), handle(async (_req, res) => {
    const base = db('notifications').where({ user_id: res.locals.user.id });
    if (res.locals.query.unread) base.whereNull('read_at');
    const page = await paginate(base, res.locals.query, (q) => q.select('id', 'type', 'payload', 'read_at', 'created_at').orderBy('created_at', 'desc'));
    const unread = await db('notifications').where({ user_id: res.locals.user.id }).whereNull('read_at').count({ n: '*' }).first();
    return { ...page, meta: { ...page.meta, unread: Number(unread?.n ?? 0) } };
  }));

  r.patch('/me/notifications/:id', requireAuth, validate('params', idParam), validate('body', z.object({ read: z.boolean().default(true) })), handle(async (_req, res) => {
    const n = await db('notifications').where({ id: res.locals.params.id, user_id: res.locals.user.id })
      .update({ read_at: res.locals.body.read ? db.fn.now() : null }).returning(['id', 'read_at']);
    if (!n.length) throw notFound('Notification');
    return { data: n[0] };
  }));

  r.post('/me/notifications/read-all', requireAuth, handle(async (_req, res) => {
    const count = await db('notifications').where({ user_id: res.locals.user.id }).whereNull('read_at').update({ read_at: db.fn.now() });
    return { data: { updated: count } };
  }));

  return r;
}
