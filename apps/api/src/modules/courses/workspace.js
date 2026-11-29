import { Router } from 'express';
import { announcementSchema, childParam, idParam, recordingSchema, resourceSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { notify, publish } from '../../lib/events.js';
import { courseContent } from './content.js';
import { assertMedia } from '../uploads/media.js';

/**
 * Recordings, resources and announcements for one course. Mounted twice: under /trainer/courses
 * (only courses where trainer_id = me) and /admin/courses (any course).
 * @param {{ db: import('knex').Knex, prefix: string, canManage: (user: { id: number, role: string }, courseId: number) => Promise<boolean> }} opts
 */
export function courseWorkspaceRoutes({ db, prefix, canManage }) {
  const r = Router();
  const content = courseContent(db);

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
    publish('course.announcement', [`course:${c.id}`], { courseId: c.id, announcement: row });
    await notify(db, await content.studentIds(c.id), 'course.announcement', { courseId: c.id, courseTitle: c.title, title: row.title });
    res.status(201);
    return { data: row };
  }));

  r.delete(`${prefix}/:id/announcements/:rid`, validate('params', childParam), handle(async (_req, res) => {
    const c = await course(res);
    const n = await db('course_announcements').where({ id: res.locals.params.rid, course_id: c.id }).del();
    if (!n) throw notFound('Announcement');
    res.status(204).end();
  }));

  return r;
}
