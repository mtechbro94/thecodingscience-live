import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAll, db, resetAll, signIn } from './helpers.js';

afterAll(closeAll);

/** @type {Record<string, number>} */
let ids = {};

beforeEach(async () => {
  await resetAll();
  const [py, web] = await db('courses').insert([
    { slug: 'python', title: 'Python', price_paise: 500000, status: 'published' },
    { slug: 'web', title: 'Web Dev', price_paise: 800000, status: 'published' },
  ]).returning('id');
  const [r1, r2] = await db('course_recordings').insert([
    { course_id: py.id, title: 'Intro', url: 'https://youtu.be/a', position: 1 },
    { course_id: py.id, title: 'Loops', url: 'https://youtu.be/b', position: 2 },
  ]).returning('id');
  ids = { py: py.id, web: web.id, r1: r1.id, r2: r2.id };
});

/** @param {number} userId @param {number} courseId */
const enroll = (userId, courseId) => db('enrollments').insert({ user_id: userId, course_id: courseId, source: 'admin' });

describe('student', () => {
  it('sees only enrolled course content and tracks progress', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    expect((await s.get(`/me/courses/${ids.py}`)).status).toBe(403);
    await enroll(s.userId, ids.py);

    const content = await s.get(`/me/courses/${ids.py}`);
    expect(content.status).toBe(200);
    expect(content.body.data.recordings.map((/** @type {any} */ r) => r.title)).toEqual(['Intro', 'Loops']);

    await s.put(`/me/courses/${ids.py}/progress`, { recordingId: ids.r1, done: true }).expect(200);
    const dash = await s.get('/me/dashboard');
    expect(dash.body.data.courses).toHaveLength(1);
    expect(dash.body.data.courses[0]).toMatchObject({ slug: 'python', recordings: 2, completed: 1, progress_pct: 50 });

    // A recording from another course cannot be marked.
    await enroll(s.userId, ids.web);
    expect((await s.put(`/me/courses/${ids.web}/progress`, { recordingId: ids.r1, done: true })).status).toBe(404);
  });

  it('reviews only enrolled courses, and edits go back to moderation', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    expect((await s.post('/courses/python/reviews', { rating: 5 })).status).toBe(403);
    await enroll(s.userId, ids.py);
    const first = await s.post('/courses/python/reviews', { rating: 5, body: 'Great' });
    expect(first.status).toBe(201);
    expect(first.body.data.status).toBe('pending');
    await db('course_reviews').update({ status: 'approved' });
    const edit = await s.post('/courses/python/reviews', { rating: 4, body: 'Good' });
    expect(edit.body.data).toMatchObject({ rating: 4, status: 'pending' });
    expect(await db('course_reviews').count({ n: '*' }).first()).toEqual({ n: 1 });
  });

  it('updates the profile and reads notifications', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    const p = await s.patch('/me/profile', { name: 'New Name', phone: '+91 98765 43210', locale: 'hi' });
    expect(p.body.data).toMatchObject({ name: 'New Name', locale: 'hi' });

    await db('notifications').insert([{ user_id: s.userId, type: 'x', payload: '{}' }, { user_id: s.userId, type: 'y', payload: '{}' }]);
    const list = await s.get('/me/notifications');
    expect(list.body.meta.unread).toBe(2);
    await s.patch(`/me/notifications/${list.body.data[0].id}`, { read: true }).expect(200);
    expect((await s.get('/me/notifications?unread=true')).body.data).toHaveLength(1);
    await s.post('/me/notifications/read-all', {}).expect(200);
    expect((await s.get('/me/notifications')).body.meta.unread).toBe(0);
  });

  it('lists only their own orders', async () => {
    const a = await signIn('student', 'a@gmail.com');
    const b = await signIn('student', 'b@gmail.com');
    await db('orders').insert({ user_id: a.userId, item_type: 'course', item_id: ids.py, subtotal_paise: 500000, total_paise: 500000 });
    expect((await a.get('/me/orders')).body.data[0]).toMatchObject({ item_title: 'Python', status: 'pending' });
    expect((await b.get('/me/orders')).body.data).toHaveLength(0);
  });
});

describe('trainer', () => {
  it('manages only their own courses and notifies enrolled students', async () => {
    const t = await signIn('trainer', 'trainer@x.com');
    await db('courses').where({ id: ids.py }).update({ trainer_id: t.userId });
    const stu = await signIn('student', 'stu@gmail.com');
    await enroll(stu.userId, ids.py);

    const dash = await t.get('/trainer/dashboard');
    expect(dash.body.data.courses).toHaveLength(1);
    expect(dash.body.data.totals).toMatchObject({ courses: 1, students: 1 });

    expect((await t.get(`/trainer/courses/${ids.web}`)).status).toBe(404);
    expect((await t.post(`/trainer/courses/${ids.web}/recordings`, { title: 'Extra', url: 'https://youtu.be/x' })).status).toBe(403);

    const rec = await t.post(`/trainer/courses/${ids.py}/recordings`, { title: 'Functions', url: 'https://youtu.be/c' });
    expect(rec.status).toBe(201);
    expect(rec.body.data.position).toBe(3);
    await t.post(`/trainer/courses/${ids.py}/resources`, { title: 'Slides', url: 'https://example.com/s.pdf', fileType: 'pdf' }).expect(201);
    await t.post(`/trainer/courses/${ids.py}/announcements`, { title: 'Class moved', body: 'Tomorrow at 6 PM' }).expect(201);

    const notes = (await stu.get('/me/notifications')).body.data.map((/** @type {any} */ n) => n.type);
    expect(notes).toEqual(expect.arrayContaining(['course.recording', 'course.announcement']));
    const course = (await t.get(`/trainer/courses/${ids.py}`)).body.data;
    expect(course.roster).toHaveLength(1);
    expect(course.resources[0].title).toBe('Slides');
    expect((await stu.get('/me/dashboard')).body.data.announcements[0].title).toBe('Class moved');

    await t.del(`/trainer/courses/${ids.py}/recordings/${rec.body.data.id}`).expect(204);
    expect((await stu.get('/trainer/dashboard')).status).toBe(403);
  });

  it('writes blog drafts but cannot publish', async () => {
    const t = await signIn('trainer', 'trainer@x.com');
    const draft = await t.post('/trainer/blogs', { title: 'My first post', contentMd: '# Hi' });
    expect(draft.body.data).toMatchObject({ slug: 'my-first-post', status: 'draft' });
    const sent = await t.patch(`/trainer/blogs/${draft.body.data.id}`, { submit: true, status: 'published' });
    expect(sent.body.data.status).toBe('review');
    expect(sent.body.data.content_md).toBe('# Hi');
    await db('blogs').update({ status: 'published' });
    expect((await t.patch(`/trainer/blogs/${draft.body.data.id}`, { title: 'Changed' })).status).toBe(409);
    // Same title → unique slug.
    expect((await t.post('/trainer/blogs', { title: 'My first post' })).body.data.slug).toBe('my-first-post-2');
  });

  it('updates their public profile from the dashboard and syncs with /team and /trainers/:slug', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const t = await signIn('trainer', 'trainer@x.com');
    await db('courses').where({ id: ids.py }).update({ trainer_id: t.userId });
    await a.post('/admin/team', { name: 'Demo Trainer', userId: t.userId, specialization: 'Initial', expertise: ['Python'] }).expect(201);

    await t.patch('/trainer/profile', {
      specialization: 'AI & Python Mentor',
      education: 'M.Tech, Computer Science',
      experienceYears: 7,
      bio: 'Helping Kashmiri school and college students build real software.',
      expertise: ['Python', 'Machine Learning', 'SQL'],
    }).expect(200);

    // Partial update preserves existing fields.
    const partial = await t.patch('/trainer/profile', { experienceYears: 8 }).expect(200);
    expect(partial.body.data).toMatchObject({ specialization: 'AI & Python Mentor', experience_years: 8, team_slug: 'demo-trainer', is_listed: true });

    const team = (await t.get('/team')).body.data;
    expect(team[0]).toMatchObject({ slug: 'demo-trainer', specialization: 'AI & Python Mentor' });

    const pub = (await t.get('/trainers/demo-trainer')).body.data;
    expect(pub).toMatchObject({
      slug: 'demo-trainer',
      specialization: 'AI & Python Mentor',
      education: 'M.Tech, Computer Science',
      experience_years: 8,
      expertise: ['Python', 'Machine Learning', 'SQL'],
    });
    expect(pub.courses.map((/** @type {any} */ c) => c.slug)).toEqual(['python']);
  });

  it('preserves batch mode/status on partial updates and supports multi-kind certificates', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const s = await signIn('student', 'stu@gmail.com');

    const batch = await a.post(`/admin/courses/${ids.py}/batches`, {
      name: 'Morning Batch', startsAt: '2026-12-20T10:00:00Z', mode: 'offline', status: 'closed',
    }).expect(201);
    const patched = await a.patch(`/admin/courses/${ids.py}/batches/${batch.body.data.id}`, {
      name: 'Morning Batch Renamed',
    }).expect(200);
    expect(patched.body.data).toMatchObject({ name: 'Morning Batch Renamed', mode: 'offline', status: 'closed' });

    const c1 = await a.post('/admin/certificates', {
      userId: s.userId, courseId: ids.py, kind: 'course', name: 'Stu', title: 'Python', issuedAt: '2026-12-16',
    }).expect(201);
    expect(c1.body.data.code).toMatch(/^TCS-CC-\d{4}-[A-Z2-9]{6}$/);

    // Issuing a non-course certificate for the same (userId, courseId) succeeds, while a duplicate course cert conflicts.
    const c2 = await a.post('/admin/certificates', {
      userId: s.userId, courseId: ids.py, kind: 'program', name: 'Stu', title: 'Python Program', issuedAt: '2026-12-16',
    }).expect(201);
    expect(c2.body.data.code).toMatch(/^TCS-PC-\d{4}-[A-Z2-9]{6}$/);

    const dup = await a.post('/admin/certificates', {
      userId: s.userId, courseId: ids.py, kind: 'course', name: 'Stu', title: 'Python Duplicate',
    });
    expect(dup.status).toBe(409);
  });
});
