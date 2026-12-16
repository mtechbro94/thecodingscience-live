import { Router } from 'express';
import { announcementSchema, batchSchema, certificateIssueSchema, childParam, idParam, recordingSchema, resourceSchema, sessionSchema, sessionSeriesSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { notify, publish } from '../../lib/events.js';
import { courseContent } from './content.js';
import { assertMedia } from '../uploads/media.js';
import { classesService } from '../classes/service.js';
import { columnsFrom } from '../admin/crud.js';
import { sentOnly } from '../admin/crud.js';

/**
 * Recordings, resources and announcements for one course. Mounted twice: under /trainer/courses
 * (only courses where trainer_id = me) and /admin/courses (any course).
 * @param {{ db: import('knex').Knex, prefix: string, canManage: (user: { id: number, role: string }, courseId: number) => Promise<boolean> }} opts
 */
export function courseWorkspaceRoutes({ db, prefix, canManage }) {
  const r = Router();
  const content = courseContent(db);
  const classes = classesService(db);

  /** @param {import('express').Response} res */
  async function course(res) {
    const id = res.locals.params.id;
    const row = await db('courses').where({ id }).first('id', 'title', 'slug', 'trainer_id');
    if (!row) throw notFound('Course');
    if (!(await canManage(res.locals.user, id))) throw new AppError('forbidden', 'You can only manage your own courses');
    return row;
  }

  r.post(`${prefix}/:id/recordings`, validate('params', idParam), validate('body', recordingSchema), handle(async (_req, res) => {
    const c = await course(res);
    const b = res.locals.body;
    const position = b.position ?? Number((await db('course_recordings').where({ course_id: c.id }).max({ m: 'position' }).first())?.m ?? 0) + 1;
    const [rec] = await db('course_recordings')
      .insert({ course_id: c.id, title: b.title, url: b.url, provider: b.provider, position, created_by: res.locals.user.id })
      .returning(['id', 'title', 'url', 'provider', 'position', 'created_at']);
    await audit(db, { actorId: res.locals.user.id, action: 'recording.create', entity: 'course_recordings', entityId: rec.id, diff: { courseId: c.id } });
    publish('course.recording.added', [`course:${c.id}`], { courseId: c.id, recording: rec });
    await notify(db, await content.studentIds(c.id), 'course.recording', { courseId: c.id, courseTitle: c.title, title: rec.title });
    res.status(201);
    return { data: rec };
  }));

  r.delete(`${prefix}/:id/recordings/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const n = await db('course_recordings').where({ id: res.locals.params.rid, course_id: c.id }).del();
    if (!n) throw notFound('Recording');
    await audit(db, { actorId: res.locals.user.id, action: 'recording.delete', entity: 'course_recordings', entityId: res.locals.params.rid });
    res.status(204).end();
  }));

  r.post(`${prefix}/:id/resources`, validate('params', idParam), validate('body', resourceSchema), handle(async (_req, res) => {
    const c = await course(res);
    const b = res.locals.body;
    await assertMedia(db, b.mediaId, 'resource', res.locals.user, 'mediaId');
    const fileType = b.fileType ?? (b.mediaId ? (await db('media').where({ id: b.mediaId }).first('storage_key'))?.storage_key.split('.').pop() : null);
    const [row] = await db('course_resources')
      .insert({ course_id: c.id, title: b.title, url: b.mediaId ? null : b.url, media_id: b.mediaId ?? null, file_type: fileType ?? null, created_by: res.locals.user.id })
      .returning(['id', 'title', 'url', 'media_id', 'file_type', 'created_at']);
    if (row.media_id) row.url = (await db('media').where({ id: row.media_id }).first('url'))?.url ?? null;
    await audit(db, { actorId: res.locals.user.id, action: 'resource.create', entity: 'course_resources', entityId: row.id, diff: { courseId: c.id } });
    res.status(201);
    return { data: row };
  }));

  r.delete(`${prefix}/:id/resources/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const n = await db('course_resources').where({ id: res.locals.params.rid, course_id: c.id }).del();
    if (!n) throw notFound('Resource');
    await audit(db, { actorId: res.locals.user.id, action: 'resource.delete', entity: 'course_resources', entityId: res.locals.params.rid });
    res.status(204).end();
  }));

  r.post(`${prefix}/:id/announcements`, validate('params', idParam), validate('body', announcementSchema), handle(async (_req, res) => {
    const c = await course(res);
    const [row] = await db('course_announcements')
      .insert({ course_id: c.id, author_id: res.locals.user.id, title: res.locals.body.title, body: res.locals.body.body })
      .returning(['id', 'title', 'body', 'created_at']);
    await audit(db, { actorId: res.locals.user.id, action: 'announcement.create', entity: 'course_announcements', entityId: row.id, diff: { courseId: c.id } });
    publish('course.announcement', [`course:${c.id}`], { courseId: c.id, announcement: row });
    await notify(db, await content.studentIds(c.id), 'course.announcement', { courseId: c.id, courseTitle: c.title, title: row.title });
    res.status(201);
    return { data: row };
  }));

  r.delete(`${prefix}/:id/announcements/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const n = await db('course_announcements').where({ id: res.locals.params.rid, course_id: c.id }).del();
    if (!n) throw notFound('Announcement');
    await audit(db, { actorId: res.locals.user.id, action: 'announcement.delete', entity: 'course_announcements', entityId: res.locals.params.rid, diff: { courseId: c.id } });
    res.status(204).end();
  }));

  // ---- Batches and live class sessions ----
  r.get(`${prefix}/:id/batches`, validate('params', idParam), handle(async (_req, res) => {
    const c = await course(res);
    return { data: await classes.courseBatches(c.id) };
  }));

  r.post(`${prefix}/:id/batches`, validate('params', idParam), validate('body', batchSchema), handle(async (_req, res) => {
    const c = await course(res);
    const [row] = await db('course_batches').insert({ course_id: c.id, ...columnsFrom(res.locals.body) }).returning('*');
    await audit(db, { actorId: res.locals.user.id, action: 'batch.create', entity: 'course_batches', entityId: row.id, diff: res.locals.body });
    res.status(201);
    return { data: row };
  }));

  r.patch(`${prefix}/:id/batches/:rid`, validate('params', childParam), validate('body', batchSchema.partial()), handle(async (req, res) => {
    const c = await course(res);
    const body = sentOnly(res.locals.body, req.body);
    const cols = columnsFrom(body);
    const [row] = Object.keys(cols).length
      ? await db('course_batches').where({ id: res.locals.params.rid, course_id: c.id }).update(cols).returning('*')
      : [await db('course_batches').where({ id: res.locals.params.rid, course_id: c.id }).first()];
    if (!row) throw notFound('Batch');
    await audit(db, { actorId: res.locals.user.id, action: 'batch.update', entity: 'course_batches', entityId: row.id, diff: body });
    return { data: row };
  }));

  r.delete(`${prefix}/:id/batches/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const existing = await db('course_batches').where({ id: res.locals.params.rid, course_id: c.id }).first('id');
    if (!existing) throw notFound('Batch');
    const enrolled = await db('enrollments').where({ batch_id: existing.id, status: 'active' }).count({ n: '*' }).first();
    if (Number(enrolled?.n ?? 0) > 0) throw new AppError('conflict', 'Students are enrolled in this batch. Close it instead of deleting it.');
    await db('course_batches').where({ id: existing.id, course_id: c.id }).del();
    await audit(db, { actorId: res.locals.user.id, action: 'batch.delete', entity: 'course_batches', entityId: existing.id });
    res.status(204).end();
  }));

  /** @param {import('express').Response} res */
  async function batch(res) {
    const c = await course(res);
    const b = await db('course_batches').where({ id: res.locals.params.rid, course_id: c.id }).first();
    if (!b) throw notFound('Batch');
    return { c, b };
  }

  r.post(`${prefix}/:id/batches/:rid/sessions`, validate('params', childParam), validate('body', sessionSchema), handle(async (_req, res) => {
    const { c, b } = await batch(res);
    const [row] = await db('class_sessions').insert({ batch_id: b.id, ...columnsFrom(res.locals.body) }).returning('*');
    await audit(db, { actorId: res.locals.user.id, action: 'session.create', entity: 'class_sessions', entityId: row.id, diff: { courseId: c.id, batchId: b.id } });
    res.status(201);
    return { data: row };
  }));

  // Weekly series, e.g. Mon/Wed/Fri at 7 PM for 8 weeks. Times repeat in IST.
  r.post(`${prefix}/:id/batches/:rid/sessions/series`, validate('params', childParam), validate('body', sessionSeriesSchema), handle(async (_req, res) => {
    const { c, b } = await batch(res);
    const { title, startsAt, durationMin, weekdays, weeks } = res.locals.body;
    const first = new Date(startsAt);
    const IST = 330 * 60_000;
    const days = new Set(weekdays);
    const rows = [];
    for (let i = 0; i < weeks * 7; i++) {
      const at = new Date(first.getTime() + i * 864e5);
      if (days.has(new Date(at.getTime() + IST).getUTCDay())) rows.push({ batch_id: b.id, title: `${title} ${rows.length + 1}`, starts_at: at, duration_min: durationMin });
    }
    if (!rows.length) throw new AppError('validation_failed', 'No class falls on those days', { weekdays: ['No class falls on those days'] });
    const created = await db('class_sessions').insert(rows).returning(['id', 'title', 'starts_at']);
    await audit(db, { actorId: res.locals.user.id, action: 'session.series_create', entity: 'course_batches', entityId: b.id, diff: { courseId: c.id, count: created.length } });
    res.status(201);
    return { data: created };
  }));

  r.delete(`${prefix}/:id/sessions/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const n = await db('class_sessions').where({ id: res.locals.params.rid })
      .whereIn('batch_id', db('course_batches').where({ course_id: c.id }).select('id')).del();
    if (!n) throw notFound('Class');
    await audit(db, { actorId: res.locals.user.id, action: 'session.delete', entity: 'class_sessions', entityId: res.locals.params.rid, diff: { courseId: c.id } });
    res.status(204).end();
  }));

  // ---- Students and certificates ----
  r.get(`${prefix}/:id/students`, validate('params', idParam), handle(async (_req, res) => {
    const c = await course(res);
    const total = Number((await db('course_recordings').where({ course_id: c.id }).count({ n: '*' }).first())?.n ?? 0);
    const rows = await db('enrollments as e').join('users as u', 'u.id', 'e.user_id').leftJoin('course_batches as b', 'b.id', 'e.batch_id')
      .leftJoin('certificates as k', function joinCert() {
        this.on('k.user_id', 'e.user_id').andOn('k.course_id', 'e.course_id').andOnVal('k.kind', '=', 'course');
      })
      .where({ 'e.course_id': c.id, 'e.status': 'active' }).orderBy('u.name')
      .select('u.id', 'u.name', 'u.email', 'e.enrolled_at', 'e.progress', 'b.name as batch_name', 'k.code as certificate_code', 'k.revoked_at as certificate_revoked_at');
    return {
      data: rows.map(({ progress, ...s }) => {
        const done = Array.isArray(progress?.completed) ? progress.completed.length : 0;
        return { ...s, progress_pct: total ? Math.min(100, Math.round((done / total) * 100)) : 0 };
      }),
    };
  }));

  r.post(`${prefix}/:id/certificates`, validate('params', idParam), validate('body', certificateIssueSchema), handle(async (_req, res) => {
    const c = await course(res);
    const { certificate, created } = await classes.issueCertificate({ userId: res.locals.body.userId, courseId: c.id, issuedBy: res.locals.user.id });
    await audit(db, { actorId: res.locals.user.id, action: 'certificate.issue', entity: 'certificates', entityId: certificate.id, diff: { courseId: c.id, userId: res.locals.body.userId } });
    res.status(created ? 201 : 200);
    return { data: certificate };
  }));

  r.delete(`${prefix}/:id/certificates/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const [row] = await db('certificates').where({ user_id: res.locals.params.rid, course_id: c.id, kind: 'course' }).update({ revoked_at: db.fn.now() }).returning(['id']);
    if (!row) throw notFound('Certificate');
    await audit(db, { actorId: res.locals.user.id, action: 'certificate.revoke', entity: 'certificates', entityId: row.id });
    res.status(204).end();
  }));

  return r;
}
