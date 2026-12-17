import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAll, db, mailer, resetAll, signIn } from './helpers.js';
import { classesService } from '../src/modules/classes/service.js';

afterAll(closeAll);

/** @type {Record<string, number>} */
let ids = {};

beforeEach(async () => {
  await resetAll();
  const [py] = await db('courses').insert([{ slug: 'python', title: 'Python', price_paise: 500000, status: 'published' }]).returning('id');
  const [r1, r2] = await db('course_recordings').insert([
    { course_id: py.id, title: 'Intro', url: 'https://youtu.be/a', position: 1 },
    { course_id: py.id, title: 'Loops', url: 'https://youtu.be/b', position: 2 },
  ]).returning('id');
  await db('coupons').insert({ code: 'FREE', type: 'pct', value: 100 });
  ids = { py: py.id, r1: r1.id, r2: r2.id };
});

const inDays = (/** @type {number} */ d) => new Date(Date.now() + d * 864e5).toISOString();

describe('batches', () => {
  it('lets staff manage batches and sessions, and blocks deleting a batch with students', async () => {
    const admin = await signIn('admin', 'admin@tcs.test');
    const made = await admin.post(`/admin/courses/${ids.py}/batches`, { name: 'Jan evening', startsAt: inDays(10), schedule: 'Mon, Wed, Fri 7 PM', seats: 2, meetUrl: 'https://meet.google.com/abc-defg-hij' });
    expect(made.status).toBe(201);
    const bid = made.body.data.id;

    const one = await admin.post(`/admin/courses/${ids.py}/batches/${bid}/sessions`, { title: 'Kickoff', startsAt: inDays(10), durationMin: 90 });
    expect(one.status).toBe(201);
    const series = await admin.post(`/admin/courses/${ids.py}/batches/${bid}/sessions/series`, { title: 'Class', startsAt: inDays(11), durationMin: 120, weekdays: [1, 3, 5], weeks: 2 });
    expect(series.status).toBe(201);
    expect(series.body.data).toHaveLength(6);

    const list = await admin.get(`/admin/courses/${ids.py}/batches`);
    expect(list.body.data[0]).toMatchObject({ name: 'Jan evening', seats: 2, seats_left: 2 });
    expect(list.body.data[0].sessions).toHaveLength(7);

    const pub = await admin.get('/courses/python');
    expect(pub.body.data.batches).toEqual([expect.objectContaining({ id: bid, seats_left: 2 })]);
    expect(pub.body.data.batches[0].meet_url).toBeUndefined();

    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin', batch_id: bid });
    expect((await admin.del(`/admin/courses/${ids.py}/batches/${bid}`)).status).toBe(409);
  });

  it('makes students pick a batch with seats at checkout', async () => {
    const [full, open] = await db('course_batches').insert([
      { course_id: ids.py, name: 'Full', starts_at: inDays(5), seats: 1 },
      { course_id: ids.py, name: 'Open', starts_at: inDays(20), seats: 10 },
    ]).returning('id');
    const other = await signIn('student', 'other@gmail.com');
    await db('enrollments').insert({ user_id: other.userId, course_id: ids.py, source: 'admin', batch_id: full.id });

    const s = await signIn('student', 'stu@gmail.com');
    const quote = await s.post('/checkout/quote', { itemType: 'course', slug: 'python' });
    expect(quote.body.data.batches.map((/** @type {any} */ b) => [b.name, b.seats_left])).toEqual([['Full', 0], ['Open', 10]]);

    const none = await s.post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'upi', couponCode: 'FREE' });
    expect(none.status).toBe(422);
    expect(none.body.error.fields.batchId).toBeTruthy();
    const isFull = await s.post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'upi', couponCode: 'FREE', batchId: full.id });
    expect(isFull.status).toBe(409);
    const ok = await s.post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'upi', couponCode: 'FREE', batchId: open.id });
    expect(ok.body.data.status).toBe('paid');
    expect(await db('enrollments').where({ user_id: s.userId }).first('batch_id')).toEqual({ batch_id: open.id });
  });

  it('lets an enrolled student without a batch pick one, once', async () => {
    const [b] = await db('course_batches').insert({ course_id: ids.py, name: 'Open', starts_at: inDays(3), seats: 5 }).returning('id');
    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin' });
    const before = await s.get(`/me/courses/${ids.py}`);
    expect(before.body.data.openBatches).toHaveLength(1);
    expect((await s.put(`/me/courses/${ids.py}/batch`, { batchId: b.id })).status).toBe(200);
    expect((await s.put(`/me/courses/${ids.py}/batch`, { batchId: b.id })).status).toBe(409);
    const after = await s.get(`/me/courses/${ids.py}`);
    expect(after.body.data.batch).toMatchObject({ id: b.id, name: 'Open' });
  });
});

describe('live classes', () => {
  it('shows the join link only inside the join window', async () => {
    const [b] = await db('course_batches').insert({ course_id: ids.py, name: 'B', starts_at: inDays(-1), meet_url: 'https://meet.google.com/batch-link' }).returning('id');
    await db('class_sessions').insert([
      { batch_id: b.id, title: 'Now', starts_at: new Date(Date.now() - 10 * 60_000), duration_min: 60, join_url: 'https://zoom.us/j/1' },
      { batch_id: b.id, title: 'Soon', starts_at: new Date(Date.now() + 10 * 60_000), duration_min: 60 },
      { batch_id: b.id, title: 'Later', starts_at: inDays(2), duration_min: 60 },
      { batch_id: b.id, title: 'Past', starts_at: inDays(-2), duration_min: 60 },
    ]);
    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin', batch_id: b.id });
    const dash = await s.get('/me/dashboard');
    const byTitle = Object.fromEntries(dash.body.data.sessions.map((/** @type {any} */ x) => [x.title, x]));
    expect(Object.keys(byTitle)).toEqual(['Now', 'Soon', 'Later']);
    expect(byTitle.Now).toMatchObject({ join_open: true, join_url: 'https://zoom.us/j/1' });
    expect(byTitle.Soon).toMatchObject({ join_open: true, join_url: 'https://meet.google.com/batch-link' });
    expect(byTitle.Later).toMatchObject({ join_open: false, join_url: null, has_link: true });
    expect(byTitle.Later.meet_url).toBeUndefined();
  });

  it('reminds each class once, by email and in-app', async () => {
    const [b] = await db('course_batches').insert({ course_id: ids.py, name: 'B', starts_at: inDays(1) }).returning('id');
    await db('class_sessions').insert([
      { batch_id: b.id, title: 'Soon', starts_at: new Date(Date.now() + 30 * 60_000), duration_min: 60 },
      { batch_id: b.id, title: 'Tomorrow', starts_at: inDays(1), duration_min: 60 },
    ]);
    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin', batch_id: b.id });
    mailer.sent.length = 0;
    const svc = classesService(db);
    expect(await svc.sendClassReminders(mailer)).toEqual({ sessions: 1, emails: 1 });
    expect(await svc.sendClassReminders(mailer)).toEqual({ sessions: 0, emails: 0 });
    expect(mailer.sent[0]).toMatchObject({ to: 'stu@gmail.com' });
    expect(mailer.sent[0].subject).toMatch(/Soon|Python/);
    expect(await db('notifications').where({ user_id: s.userId, type: 'class.reminder' }).count({ n: '*' }).first()).toEqual({ n: 1 });
  });
});

describe('certificates', () => {
  it('issues one on completion, verifies publicly, and can be revoked and re-issued', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin' });
    const half = await s.put(`/me/courses/${ids.py}/progress`, { recordingId: ids.r1, done: true });
    expect(half.body.data.certificate).toBeUndefined();
    const all = await s.put(`/me/courses/${ids.py}/progress`, { recordingId: ids.r2, done: true });
    const code = all.body.data.certificate.code;
    expect(code).toMatch(/^TCS-[A-Z2-9]{4}-[A-Z2-9]{4}$/);

    const v = await s.get(`/certificates/${code.toLowerCase()}`);
    expect(v.body.data).toMatchObject({ code, name: 'stu', course_title: 'Python', valid: true });
    expect((await s.get('/certificates/TCS-NOPE-NOPE')).status).toBe(404);

    const admin = await signIn('admin', 'admin@tcs.test');
    const students = await admin.get(`/admin/courses/${ids.py}/students`);
    expect(students.body.data[0]).toMatchObject({ email: 'stu@gmail.com', progress_pct: 100, certificate_code: code });
    expect((await admin.del(`/admin/courses/${ids.py}/certificates/${s.userId}`)).status).toBe(204);
    expect((await s.get(`/certificates/${code}`)).body.data.valid).toBe(false);
    const again = await admin.post(`/admin/courses/${ids.py}/certificates`, { userId: s.userId });
    expect(again.status).toBe(201);
    expect(again.body.data.code).toBe(code);
    expect((await s.get(`/certificates/${code}`)).body.data.valid).toBe(true);
  });

  it('does not auto-issue when the course has no certificate, and trainers only manage their own courses', async () => {
    await db('courses').where({ id: ids.py }).update({ certificate: false });
    const s = await signIn('student', 'stu@gmail.com');
    await db('enrollments').insert({ user_id: s.userId, course_id: ids.py, source: 'admin' });
    await s.put(`/me/courses/${ids.py}/progress`, { recordingId: ids.r1, done: true });
    const r = await s.put(`/me/courses/${ids.py}/progress`, { recordingId: ids.r2, done: true });
    expect(r.body.data.certificate).toBeUndefined();

    const t = await signIn('trainer', 'trainer@tcs.test');
    expect((await t.post(`/trainer/courses/${ids.py}/certificates`, { userId: s.userId })).status).toBe(403);
    await db('courses').where({ id: ids.py }).update({ trainer_id: t.userId });
    expect((await t.post(`/trainer/courses/${ids.py}/certificates`, { userId: s.userId })).status).toBe(201);
  });

  it('issues, lists, verifies, revokes and reissues all 5 certificate templates via admin', async () => {
    const admin = await signIn('admin', 'admin@tcs.test');
    const samples = [
      { kind: 'course', name: 'Summi Zargar', title: 'Machine Learning', trackLabel: 'Explorers · Grades 5-6', period: '8 weeks' },
      { kind: 'internship', name: 'Preeti Yadav', title: 'AI Intern', domain: 'Coding & AI Education', period: '01 Jun - 31 Jul 2026' },
      { kind: 'program', name: 'Sagar Ali', title: 'AI Innovators', trackLabel: 'Intermediate · 6 Courses', period: '6 courses · 288 hours' },
      { kind: 'appreciation', name: 'Mehak Priya', title: 'AI Community Workshop' },
      { kind: 'participation', name: 'Sahil Kumar', title: 'Agentic AI BootCamp', venue: 'Online' },
    ];
    const created = [];
    for (const body of samples) {
      const res = await admin.post('/admin/certificates', body);
      expect(res.status).toBe(201);
      created.push(res.body.data);
      const pub = await admin.get(`/certificates/${res.body.data.code}`);
      expect(pub.status).toBe(200);
      expect(pub.body.data).toMatchObject({ kind: body.kind, name: body.name, course_title: body.title, valid: true });
      expect(pub.body.data.qr_data_url).toMatch(/^data:image\/png;base64,/);
    }
    expect(created[0].code).toMatch(/^TCS-CC-\d{4}-[A-Z2-9]{6}$/);
    expect(created[1].code).toMatch(/^TCS-IN-\d{4}-[A-Z2-9]{6}$/);
    expect(created[2].code).toMatch(/^TCS-PC-\d{4}-[A-Z2-9]{6}$/);
    expect(created[3].code).toMatch(/^TCS-AP-\d{4}-[A-Z2-9]{6}$/);
    expect(created[4].code).toMatch(/^TCS-PA-\d{4}-[A-Z2-9]{6}$/);

    const filtered = await admin.get('/admin/certificates?kind=internship');
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].code).toBe(created[1].code);

    expect((await admin.post(`/admin/certificates/${created[1].id}/revoke`, {})).status).toBe(200);
    const revoked = await admin.get(`/certificates/${created[1].code}`);
    expect(revoked.body.data.valid).toBe(false);
    expect(revoked.body.data.qr_data_url).toBeNull();
    expect((await admin.post(`/admin/certificates/${created[1].id}/reissue`, {})).status).toBe(200);
    expect((await admin.get(`/certificates/${created[1].code}`)).body.data.valid).toBe(true);
  });
});
