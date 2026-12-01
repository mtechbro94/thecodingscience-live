import { Router } from 'express';
import { idParam, listQuery, slugify, trainerBlogSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { paginate } from '../../lib/paginate.js';
import { publish } from '../../lib/events.js';
import { courseContent } from '../courses/content.js';
import { courseWorkspaceRoutes } from '../courses/workspace.js';
import { uniqueSlug } from '../admin/crud.js';
import { assertMedia } from '../uploads/media.js';

/**
 * Trainer area (architecture §6 "Trainer"). A trainer only sees courses where trainer_id = me,
 * and writes blog drafts that an admin publishes.
 * @param {{ db: import('knex').Knex }} deps
 */
export function trainerRoutes({ db }) {
  const r = Router();
  const content = courseContent(db);
  r.use('/trainer', requireRole('trainer'));

  /** @param {number} trainerId @param {number} courseId */
  const owns = async (trainerId, courseId) => !!(await db('courses').where({ id: courseId, trainer_id: trainerId }).first('id'));

  r.get('/trainer/dashboard', handle(async (_req, res) => {
    const me = res.locals.user.id;
    const courses = await db('courses as c').where('c.trainer_id', me).orderBy('c.title').select(
      'c.id', 'c.slug', 'c.title', 'c.status', 'c.level',
      db.raw(`(select count(*)::int from enrollments e where e.course_id = c.id and e.status = 'active') as students`),
      db.raw('(select count(*)::int from course_recordings r where r.course_id = c.id) as recordings'),
      db.raw(`(select round(avg(rating)::numeric, 1)::float from course_reviews r where r.course_id = c.id and r.status = 'approved') as rating`),
    );
    /** @type {{ status: string, n: number | string }[]} */
    const blogs = await db('blogs').where({ author_id: me }).select('status').count({ n: '*' }).groupBy('status');
    const profile = await db('trainer_profiles').where({ user_id: me }).first('is_approved', 'bio', 'expertise');
    return {
      data: {
        courses,
        totals: {
          courses: courses.length,
          students: courses.reduce((s, c) => s + c.students, 0),
          blogs: Object.fromEntries(blogs.map((b) => [b.status, Number(b.n)])),
        },
        profile: profile ?? null,
      },
    };
  }));

  r.get('/trainer/courses/:id', validate('params', idParam), handle(async (_req, res) => {
    const id = res.locals.params.id;
    if (!(await owns(res.locals.user.id, id))) throw notFound('Course');
    const course = await db('courses').where({ id }).first('id', 'slug', 'title', 'summary', 'status', 'level', 'duration');
    const roster = await db('enrollments as e').join('users as u', 'u.id', 'e.user_id').where({ 'e.course_id': id, 'e.status': 'active' })
      .orderBy('e.enrolled_at', 'desc').select('u.id', 'u.name', 'u.email', 'e.enrolled_at', 'e.progress');
    const data = await content.load(id);
    const recIds = data.recordings.map((/** @type {{id:number}} */ x) => x.id);
    return {
      data: {
        ...course, ...data,
        roster: roster.map(({ progress, ...s }) => ({ ...s, completed: content.completed(progress, recIds).length })),
      },
    };
  }));

  r.use(courseWorkspaceRoutes({ db, prefix: '/trainer/courses', canManage: (user, courseId) => owns(user.id, courseId) }));

  // ---- Blogs: draft → review; admins publish. ----
  const myBlog = (/** @type {number} */ me, /** @type {number} */ id) => db('blogs').where({ id, author_id: me }).first();
  const blogCols = ['id', 'slug', 'title', 'excerpt', 'content_md', 'status', 'published_at', 'cover_media_id', 'created_at', 'updated_at'];

  r.get('/trainer/blogs', validate('query', listQuery), handle(async (_req, res) =>
    paginate(db('blogs').where({ author_id: res.locals.user.id }), res.locals.query, (q) => q.select(blogCols.filter((c) => c !== 'content_md')).orderBy('updated_at', 'desc'))));

  r.get('/trainer/blogs/:id', validate('params', idParam), handle(async (_req, res) => {
    const blog = await myBlog(res.locals.user.id, res.locals.params.id);
    if (!blog) throw notFound('Post');
    return { data: Object.fromEntries(blogCols.map((c) => [c, blog[c]])) };
  }));

  r.post('/trainer/blogs', validate('body', trainerBlogSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    await assertMedia(db, b.coverMediaId, 'cover', res.locals.user, 'coverMediaId');
    const [row] = await db('blogs').insert({
      slug: await uniqueSlug(db, 'blogs', slugify(b.title)), title: b.title, excerpt: b.excerpt, content_md: b.contentMd,
      author_id: res.locals.user.id, status: b.submit ? 'review' : 'draft', cover_media_id: b.coverMediaId ?? null,
    }).returning(blogCols);
    if (row.status === 'review') publish('blog.review', ['role:admin'], { blogId: row.id, title: row.title });
    res.status(201);
    return { data: row };
  }));

  r.patch('/trainer/blogs/:id', validate('params', idParam), validate('body', trainerBlogSchema.partial()), handle(async (_req, res) => {
    const blog = await myBlog(res.locals.user.id, res.locals.params.id);
    if (!blog) throw notFound('Post');
    if (blog.status === 'published') throw new AppError('conflict', 'This post is published. Ask an admin to make changes.');
    const b = res.locals.body;
    /** @type {Record<string, unknown>} */
    const patch = {};
    if (b.title !== undefined) patch.title = b.title;
    if (b.excerpt !== undefined) patch.excerpt = b.excerpt;
    if (b.contentMd !== undefined) patch.content_md = b.contentMd;
    if (b.submit !== undefined) patch.status = b.submit ? 'review' : 'draft';
    if (b.coverMediaId !== undefined) {
      await assertMedia(db, b.coverMediaId, 'cover', res.locals.user, 'coverMediaId');
      patch.cover_media_id = b.coverMediaId;
    }
    const [row] = await db('blogs').where({ id: blog.id }).update(patch).returning(blogCols);
    if (row.status === 'review' && blog.status !== 'review') publish('blog.review', ['role:admin'], { blogId: row.id, title: row.title });
    return { data: row };
  }));

  r.delete('/trainer/blogs/:id', validate('params', idParam), handle(async (_req, res) => {
    const blog = await myBlog(res.locals.user.id, res.locals.params.id);
    if (!blog) throw notFound('Post');
    if (blog.status === 'published') throw new AppError('conflict', 'Published posts can only be removed by an admin.');
    await db('blogs').where({ id: blog.id }).del();
    res.status(204).end();
  }));

  return r;
}
