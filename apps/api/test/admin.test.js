import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAll, db, mailer, resetAll, signIn } from './helpers.js';

afterAll(closeAll);
beforeEach(resetAll);

describe('admin guard', () => {
  it('rejects students and trainers', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    const t = await signIn('trainer', 't@x.com');
    for (const c of [s, t]) {
      expect((await c.get('/admin/stats')).status).toBe(403);
      expect((await c.post('/admin/coupons', { code: 'HACK', type: 'pct', value: 100 })).status).toBe(403);
    }
  });
});

describe('admin catalog CRUD', () => {
  it('creates, lists, updates and deletes courses with modules', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const t = await signIn('trainer', 't@x.com');
    const created = await a.post('/admin/courses', { title: 'Machine Learning', pricePaise: 999900, trainerId: t.userId, status: 'published' });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ slug: 'machine-learning', price_paise: 999900, level: 'all', trainer_id: t.userId });
    const id = created.body.data.id;

    expect((await a.post('/admin/courses', { title: 'Bad', pricePaise: 1, trainerId: a.userId })).status).toBe(422);
    expect((await a.post('/admin/courses', { title: 'Machine Learning', pricePaise: 1 })).body.data.slug).toBe('machine-learning-2');
    expect((await a.patch(`/admin/courses/${id}`, { slug: 'machine-learning-2' })).status).toBe(409);
    expect((await a.patch(`/admin/courses/${id}`, { slug: 'ml' })).body.data.slug).toBe('ml');

    // PATCH only touches sent fields (status stays published, not reset to the draft default).
    const patched = await a.patch(`/admin/courses/${id}`, { summary: 'Models from scratch' });
    expect(patched.body.data).toMatchObject({ summary: 'Models from scratch', status: 'published', featured: false });

    const marketing = await a.patch(`/admin/courses/${id}`, { originalPricePaise: 1499900, audience: ['Graduates'], previewUrl: 'https://youtu.be/abc' });
    expect(marketing.body.data).toMatchObject({ original_price_paise: 1499900, audience: ['Graduates'], preview_url: 'https://youtu.be/abc' });
    expect((await a.patch(`/admin/courses/${id}`, { previewUrl: 'javascript:alert(1)' })).status).toBe(422);

    const mods = await a.put(`/admin/courses/${id}/modules`, { modules: [{ title: 'Basics', lessons: ['Regression'] }, { title: 'Deep', lessons: [] }] });
    expect(mods.body.data.map((/** @type {any} */ m) => m.position)).toEqual([1, 2]);
    await a.post(`/admin/courses/${id}/recordings`, { title: 'Week 1', url: 'https://youtu.be/w1' }).expect(201);

    const detail = (await a.get(`/admin/courses/${id}`)).body.data;
    expect(detail.modules).toHaveLength(2);
    expect(detail.recordings).toHaveLength(1);

    const list = await a.get('/admin/courses?q=machine&status=published&sort=title');
    expect(list.body.meta.total).toBe(1);

    await a.del(`/admin/courses/${id}`).expect(204);
    expect((await a.get(`/admin/courses/${id}`)).status).toBe(404);
    const actions = await db('audit_log').where({ entity: 'courses' }).pluck('action');
    expect(actions).toEqual(expect.arrayContaining(['courses.create', 'courses.update', 'courses.modules', 'courses.delete']));
  });

  it('orders track courses and validates coupons', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const [c1, c2] = await db('courses').insert([{ slug: 'a', title: 'A', price_paise: 1 }, { slug: 'b', title: 'B', price_paise: 1 }]).returning('id');
    const track = (await a.post('/admin/tracks', { name: 'Data Analyst', pricePaise: 1500000, outcomes: ['SQL'] })).body.data;
    const set = await a.put(`/admin/tracks/${track.id}/courses`, { courses: [{ courseId: c2.id }, { courseId: c1.id, isRequired: false }] });
    expect(set.body.data.courses.map((/** @type {any} */ c) => c.slug)).toEqual(['b', 'a']);
    expect((await a.put(`/admin/tracks/${track.id}/courses`, { courses: [{ courseId: 9999 }] })).status).toBe(422);

    expect((await a.post('/admin/coupons', { code: 'too-much', type: 'pct', value: 150 })).status).toBe(422);
    const coupon = (await a.post('/admin/coupons', { code: 'diwali', type: 'pct', value: 20 })).body.data;
    expect(coupon.code).toBe('DIWALI');
    expect((await a.post('/admin/coupons', { code: 'DIWALI', type: 'fixed', value: 100 })).status).toBe(409);
    expect((await a.patch(`/admin/coupons/${coupon.id}`, { value: 120 })).status).toBe(422);
    expect((await a.get('/admin/coupons')).body.data[0].uses).toBe(0);
  });

  it('publishes a trainer post and tells the author', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const t = await signIn('trainer', 't@x.com');
    const post = (await t.post('/trainer/blogs', { title: 'Async JS', submit: true })).body.data;
    expect((await a.get('/admin/blogs?status=review')).body.data).toHaveLength(1);
    const pub = await a.patch(`/admin/blogs/${post.id}`, { status: 'published' });
    expect(pub.body.data.published_at).toBeTruthy();
    expect((await t.get('/me/notifications')).body.data[0].type).toBe('blog.published');
  });
});

describe('admin users', () => {
  it('creates trainers, deactivates users (ending their sessions) and protects itself', async () => {
    const a = await signIn('admin', 'admin@x.com');
    expect((await a.post('/admin/users', { email: 'new@x.com', name: 'New T', role: 'trainer' })).status).toBe(422);
    const t = await a.post('/admin/users', { email: 'New@X.com', name: 'New T', role: 'trainer', password: 'trainer-pass-1' });
    expect(t.body.data).toMatchObject({ email: 'new@x.com', role: 'trainer', trainer_approved: true });

    const stu = await signIn('student', 'stu@gmail.com');
    expect((await stu.get('/me/dashboard')).status).toBe(200);
    await a.patch(`/admin/users/${stu.userId}`, { status: 'deactivated' }).expect(200);
    expect((await stu.get('/me/dashboard')).status).toBe(401);

    expect((await a.patch(`/admin/users/${a.userId}`, { role: 'student' })).status).toBe(409);
    expect((await a.get('/admin/users?role=trainer')).body.meta.total).toBe(1);
  });
});

describe('admin payments + enrollments', () => {
  /** A student with a submitted UPI payment for a ₹5,000 course. */
  async function upiOrder() {
    const [course] = await db('courses').insert({ slug: 'py', title: 'Python', price_paise: 500000, status: 'published' }).returning('id');
    const s = await signIn('student', 'stu@gmail.com');
    const order = await s.post('/checkout/orders', { itemType: 'course', slug: 'py', method: 'upi' });
    await s.post(`/checkout/orders/${order.body.data.orderId}/upi`, { utr: '123456789012' }).expect(200);
    const payment = await db('payments').where({ order_id: order.body.data.orderId }).first();
    return { s, courseId: course.id, orderId: order.body.data.orderId, paymentId: payment.id };
  }

  it('verifies a submitted UPI payment from the queue', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const { s, orderId, paymentId } = await upiOrder();
    const queue = await a.get('/admin/payments?status=submitted&method=upi');
    expect(queue.body.data[0]).toMatchObject({ id: paymentId, utr: '123456789012', item_title: 'Python' });

    const res = await a.patch(`/admin/payments/${paymentId}`, { action: 'verify' });
    expect(res.body.data.status).toBe('verified');
    expect((await s.get(`/checkout/orders/${orderId}`)).body.data.status).toBe('paid');
    expect((await s.get('/me/dashboard')).body.data.courses).toHaveLength(1);
    expect((await s.get('/me/notifications')).body.data[0].type).toBe('payment.verified');
    expect(mailer.sent.at(-1)?.subject).toMatch(/enrolled/);
    expect((await a.patch(`/admin/payments/${paymentId}`, { action: 'verify' })).status).toBe(409);

    const order = (await a.get(`/admin/orders/${orderId}`)).body.data;
    expect(order.payments[0].verified_by_name).toBe('admin');
    expect((await a.get('/admin/orders?q=123456789012')).body.meta.total).toBe(1);
  });

  it('rejects a payment, and the student can resubmit a UTR', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const { s, orderId, paymentId } = await upiOrder();
    await a.patch(`/admin/payments/${paymentId}`, { action: 'reject', note: 'No such UTR' }).expect(200);
    expect((await s.get('/me/notifications')).body.data[0].payload.note).toBe('No such UTR');
    expect((await s.post(`/checkout/orders/${orderId}/upi`, { utr: '999988887777' })).body.data.status).toBe('submitted');
  });

  it('auto-verifies when an admin records the matching bank entry', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const { s, orderId } = await upiOrder();
    const wrongAmount = await a.post('/admin/unclaimed-payments', { utr: '000011112222', amountPaise: 500000 });
    expect(wrongAmount.body.data.matched).toBeNull();
    const hit = await a.post('/admin/unclaimed-payments', { utr: '123456789012', amountPaise: 500000, sender: 'STU' });
    expect(hit.body.data.matched.orderId).toBe(orderId);
    expect((await s.get(`/checkout/orders/${orderId}`)).body.data.status).toBe('paid');
  });

  it('grants and revokes course access', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const s = await signIn('student', 'stu@gmail.com');
    const [course] = await db('courses').insert({ slug: 'py', title: 'Python', price_paise: 1 }).returning('id');
    const grant = await a.post('/admin/enrollments', { userId: s.userId, courseId: course.id });
    expect(grant.body.data.source).toBe('admin');
    expect((await s.get(`/me/courses/${course.id}`)).status).toBe(200);
    await a.patch(`/admin/enrollments/${grant.body.data.id}`, { status: 'revoked' }).expect(200);
    expect((await s.get(`/me/courses/${course.id}`)).status).toBe(403);
    expect((await a.post('/admin/enrollments', { userId: a.userId, courseId: course.id })).status).toBe(422);
  });
});

describe('team', () => {
  it('admin manages members; the public list shows active ones in order with specialization and profile slug', async () => {
    const a = await signIn('admin', 'admin@x.com');
    await a.post('/admin/team', { name: 'Second Trainer', expertise: ['SQL'], sortOrder: 2 }).expect(201);
    await a.post('/admin/team', { name: 'First Trainer', specialization: 'AI & Python', expertise: ['Python', 'Machine Learning'], sortOrder: 1 }).expect(201);
    const hidden = await a.post('/admin/team', { name: 'Hidden Person', expertise: [], isActive: false }).expect(201);
    const list = (await a.get('/team')).body.data;
    expect(list.map((/** @type {any} */ m) => m.name)).toEqual(['First Trainer', 'Second Trainer']);
    expect(list[0]).toMatchObject({ slug: 'first-trainer', specialization: 'AI & Python', expertise: ['Python', 'Machine Learning'], photo_url: null });
    expect(Object.keys(list[0]).sort()).toEqual(['expertise', 'id', 'name', 'photo_url', 'slug', 'specialization']);
    const detail = (await a.get('/trainers/first-trainer')).body.data;
    expect(detail).toMatchObject({ slug: 'first-trainer', name: 'First Trainer', specialization: 'AI & Python', courses: [] });
    await a.patch(`/admin/team/${hidden.body.data.id}`, { isActive: true }).expect(200);
    expect((await a.get('/team')).body.data).toHaveLength(3);
    const s = await signIn('student', 'stu@gmail.com');
    await s.post('/admin/team', { name: 'Nope', expertise: [] }).expect(403);
  });
});

describe('admin inbox, content, settings, stats', () => {
  it('moderates reviews, messages and applications', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const s = await signIn('student', 'stu@gmail.com');
    const [course] = await db('courses').insert({ slug: 'py', title: 'Python', price_paise: 1, status: 'published' }).returning('id');
    await db('enrollments').insert({ user_id: s.userId, course_id: course.id });
    await s.post('/courses/py/reviews', { rating: 5, body: 'Loved it' }).expect(201);
    const pending = await a.get('/admin/reviews?status=pending');
    await a.patch(`/admin/reviews/${pending.body.data[0].id}`, { status: 'approved' }).expect(200);
    const publicReviews = await s.get('/courses/py/reviews');
    expect(publicReviews.body.data[0].body).toBe('Loved it');

    await db('contact_messages').insert({ name: 'Q', email: 'q@x.com', message: 'Hello there, a question' });
    const msg = (await a.get('/admin/messages?status=new')).body.data[0];
    expect((await a.patch(`/admin/messages/${msg.id}`, { status: 'read' })).body.data.status).toBe('read');

    await db('trainer_applications').insert({ name: 'Ann', email: 'ann@x.com' });
    const app = (await a.get('/admin/applications?kind=trainer')).body.data[0];
    expect((await a.patch(`/admin/applications/${app.id}`, { kind: 'trainer', status: 'shortlisted' })).body.data.status).toBe('shortlisted');
  });

  it('edits CMS blocks per locale and site settings', async () => {
    const a = await signIn('admin', 'admin@x.com');
    await a.put('/admin/content/home', { locale: 'en', blocks: { hero: { title: 'Learn to code' }, faq: [] } }).expect(200);
    await a.put('/admin/content/home', { locale: 'hi', blocks: { hero: { title: 'कोडिंग सीखें' } } }).expect(200);
    expect((await a.get('/content/home?locale=hi')).body.data).toEqual({ hero: { title: 'कोडिंग सीखें' }, faq: [] });
    await a.put('/admin/content/home', { locale: 'en', blocks: { faq: null } }).expect(200);
    expect(Object.keys((await a.get('/admin/content/home')).body.data)).toEqual(['hero']);

    // One flat map for the whole site, keys "page.key", Hindi over English per key; camelCase keys are allowed.
    await a.put('/admin/content/home', { locale: 'en', blocks: { newsTitle: 'Join the next batch', badge: 'Admissions open' } }).expect(200);
    await a.put('/admin/content/home', { locale: 'hi', blocks: { badge: 'प्रवेश जारी' } }).expect(200);
    expect((await a.get('/content')).body.data).toMatchObject({ 'home.newsTitle': 'Join the next batch', 'home.badge': 'Admissions open' });
    expect((await a.get('/content?locale=hi')).body.data).toMatchObject({ 'home.newsTitle': 'Join the next batch', 'home.badge': 'प्रवेश जारी' });

    await a.put('/admin/settings', { contact_email: 'hello@example.com', socials: { youtube: 'https://youtube.com/@x' } }).expect(200);
    expect((await a.get('/settings/public')).body.data.contact_email).toBe('hello@example.com');
    expect((await a.get('/admin/audit-log?entity=settings')).body.data[0].action).toBe('settings.update');
  });

  it('reports KPIs and a 30-day revenue series', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const s = await signIn('student', 'stu@gmail.com');
    await db('orders').insert({ user_id: s.userId, item_type: 'course', item_id: 1, subtotal_paise: 250000, total_paise: 250000, status: 'paid', paid_at: db.fn.now() });
    const stats = (await a.get('/admin/stats')).body.data;
    expect(stats.kpis).toMatchObject({ revenue_total: 250000, revenue_30d: 250000, students: 1 });
    expect(stats.revenueByDay).toHaveLength(30);
    expect(stats.revenueByDay.at(-1).revenue).toBe(250000);
    expect(stats.funnel.conversion).toBe(100);
  });
});
