import { createHmac } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { agentWithCsrf, app, closeAll, db, google, mailer, RZP } from './helpers.js';

afterAll(closeAll);

/** @type {Record<string, number>} */
let ids = {};

beforeEach(async () => {
  await db.raw('TRUNCATE users, courses, career_tracks, combo_programs, coupons, orders, unclaimed_payments, rate_limits, sessions, audit_log RESTART IDENTITY CASCADE');
  mailer.sent.length = 0;
  const [py, web, draft] = await db('courses').insert([
    { slug: 'python', title: 'Python', price_paise: 500000, status: 'published' },
    { slug: 'web', title: 'Web Dev', price_paise: 800000, status: 'published' },
    { slug: 'draft', title: 'Draft', price_paise: 100, status: 'draft' },
  ]).returning('id');
  const [track] = await db('career_tracks').insert({ slug: 'dev', name: 'Dev Track', price_paise: 1100000, status: 'published' }).returning('id');
  await db('career_track_courses').insert([{ track_id: track.id, course_id: py.id, position: 1 }, { track_id: track.id, course_id: web.id, position: 2 }]);
  await db('coupons').insert([
    { code: 'TEN', type: 'pct', value: 10 },
    { code: 'FREE', type: 'pct', value: 100 },
    { code: 'OLD', type: 'fixed', value: 1000, valid_until: db.raw(`now() - interval '1 day'`) },
    { code: 'ONCE', type: 'fixed', value: 1000, max_uses: 1 },
    { code: 'BIG', type: 'fixed', value: 1000, min_purchase_paise: 1000000 },
  ]);
  ids = { py: py.id, web: web.id, draft: draft.id, track: track.id };
});

/** Sign in a fresh student via the (stubbed) Google flow. */
async function student(email = 'stu@gmail.com') {
  google.next = { sub: `g-${email}`, email, emailVerified: true, name: 'Stu Dent' };
  const { agent } = await agentWithCsrf();
  await agent.get('/api/v1/auth/google');
  await agent.get('/api/v1/auth/google/callback?code=c&state=state-123');
  const me = await agent.get('/api/v1/auth/me');
  const csrf = me.body.data.csrfToken;
  /** @param {string} path @param {object} body */
  const post = (path, body) => agent.post(`/api/v1${path}`).set('X-CSRF-Token', csrf).send(body);
  return { agent, post, userId: me.body.data.user.id };
}

const sign = (/** @type {string} */ o, /** @type {string} */ p) => createHmac('sha256', RZP.keySecret).update(`${o}|${p}`).digest('hex');

describe('options', () => {
  it('returns EMI settings with Razorpay, and public settings include them', async () => {
    await db('settings').insert([{ key: 'emi_enabled', value: 'true' }, { key: 'emi_no_cost_months', value: '6' }]).onConflict('key').merge();
    const res = await request(app).get('/api/v1/checkout/options');
    expect(res.body.data).toMatchObject({ razorpay: true, upi: true, emi: { emi_enabled: true, emi_no_cost_months: 6 } });
    const pub = await request(app).get('/api/v1/settings/public?x=emi');
    expect(pub.body.data).toMatchObject({ emi_enabled: true, emi_no_cost_months: 6 });
    await db('settings').whereIn('key', ['emi_enabled', 'emi_no_cost_months']).del();
  });
});

describe('quote', () => {
  it('prices on the server and applies coupons', async () => {
    const { post } = await student();
    const plain = await post('/checkout/quote', { itemType: 'course', slug: 'python' });
    expect(plain.body.data).toMatchObject({ subtotal: 500000, discount: 0, total: 500000 });
    const ten = await post('/checkout/quote', { itemType: 'course', slug: 'python', couponCode: 'ten' });
    expect(ten.body.data).toMatchObject({ discount: 50000, total: 450000, coupon: { code: 'TEN' } });
  });

  it('rejects expired, too-small and unknown coupons on the coupon field', async () => {
    const { post } = await student();
    for (const [code, msg] of [['OLD', /expired/], ['BIG', /minimum/], ['NOPE', /not valid/]]) {
      const res = await post('/checkout/quote', { itemType: 'course', slug: 'python', couponCode: code });
      expect(res.status).toBe(422);
      expect(res.body.error.fields.couponCode[0]).toMatch(msg);
    }
  });

  it('requires a student session and a published item', async () => {
    const { agent, csrf } = await agentWithCsrf();
    expect((await agent.post('/api/v1/checkout/quote').set('X-CSRF-Token', csrf).send({ itemType: 'course', slug: 'python' })).status).toBe(401);
    const { post } = await student();
    expect((await post('/checkout/quote', { itemType: 'course', slug: 'draft' })).status).toBe(404);
  });
});

describe('Razorpay', () => {
  it('creates an order, verifies the signature and enrolls once', async () => {
    const { post, agent, userId } = await student();
    const created = await post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'razorpay', couponCode: 'TEN' });
    expect(created.status).toBe(201);
    const { orderId, razorpay } = created.body.data;
    expect(razorpay).toMatchObject({ keyId: 'rzp_test_key', amount: 450000, currency: 'INR' });

    const bad = await post('/checkout/razorpay/verify', { orderId, razorpayOrderId: razorpay.orderId, razorpayPaymentId: 'pay_1', razorpaySignature: 'a'.repeat(64) });
    expect(bad.status).toBe(400);

    // A failed attempt doesn't block a retry with a valid signature.
    const ok = await post('/checkout/razorpay/verify', { orderId, razorpayOrderId: razorpay.orderId, razorpayPaymentId: 'pay_1', razorpaySignature: sign(razorpay.orderId, 'pay_1') });
    expect(ok.status).toBe(200);
    const again = await post('/checkout/razorpay/verify', { orderId, razorpayOrderId: razorpay.orderId, razorpayPaymentId: 'pay_1', razorpaySignature: sign(razorpay.orderId, 'pay_1') });
    expect(again.status).toBe(200);

    expect(await db('enrollments').where({ user_id: userId })).toHaveLength(1);
    expect(await db('coupon_redemptions').where({ user_id: userId })).toHaveLength(1);
    const status = await agent.get(`/api/v1/checkout/orders/${orderId}`);
    expect(status.body.data).toMatchObject({ status: 'paid', total: 450000, payment: { method: 'razorpay', status: 'captured' } });
    await new Promise((r) => setTimeout(r, 20));
    expect(mailer.sent.at(-1)?.subject).toMatch(/enrolled/);
  });

  it('webhook completes an order the browser never verified, idempotently', async () => {
    const { post, userId } = await student();
    const { body } = await post('/checkout/orders', { itemType: 'career_track', slug: 'dev', method: 'razorpay' });
    const event = { event: 'payment.captured', payload: { payment: { entity: { id: 'pay_w', order_id: body.data.razorpay.orderId, amount: 1100000 } } } };
    const raw = JSON.stringify(event);
    const sig = createHmac('sha256', RZP.webhookSecret).update(raw).digest('hex');
    const hook = () => request(app).post('/api/v1/webhooks/razorpay').set('Content-Type', 'application/json').set('X-Razorpay-Signature', sig).send(raw);
    expect((await hook()).status).toBe(200);
    expect((await hook()).status).toBe(200);
    // A track enrolls the student in every course in it.
    expect((await db('enrollments').where({ user_id: userId }).pluck('course_id')).sort()).toEqual([ids.py, ids.web].sort());
    expect((await db('orders').where({ id: body.data.orderId }).first()).status).toBe('paid');

    const forged = await request(app).post('/api/v1/webhooks/razorpay').set('Content-Type', 'application/json').set('X-Razorpay-Signature', 'x').send(raw);
    expect(forged.status).toBe(403);
  });

  it('refuses to sell what the student already owns', async () => {
    const { post, userId } = await student();
    await db('enrollments').insert({ user_id: userId, course_id: ids.py, source: 'manual' });
    const res = await post('/checkout/quote', { itemType: 'course', slug: 'python' });
    expect(res.status).toBe(409);
  });
});

describe('UPI', () => {
  it('returns a UPI link and QR, then auto-verifies a UTR that matches an unclaimed payment', async () => {
    const { post, userId } = await student();
    const created = await post('/checkout/orders', { itemType: 'course', slug: 'web', method: 'upi' });
    const { orderId, upi } = created.body.data;
    expect(upi.link).toContain('upi://pay?pa=');
    expect(upi.link).toContain('am=8000.00');
    expect(upi.qr).toMatch(/^data:image\/png;base64,/);

    await db('unclaimed_payments').insert({ utr: 'UTR123456789', amount_paise: 800000 });
    const res = await post(`/checkout/orders/${orderId}/upi`, { utr: 'utr123456789' });
    expect(res.body.data.status).toBe('paid');
    expect(await db('enrollments').where({ user_id: userId, course_id: ids.web }).first()).toBeTruthy();
  });

  it('queues unmatched UTRs for admin review and blocks reuse', async () => {
    const a = await student('a@gmail.com');
    const b = await student('b@gmail.com');
    const oa = (await a.post('/checkout/orders', { itemType: 'course', slug: 'web', method: 'upi' })).body.data.orderId;
    const ob = (await b.post('/checkout/orders', { itemType: 'course', slug: 'web', method: 'upi' })).body.data.orderId;
    expect((await a.post(`/checkout/orders/${oa}/upi`, { utr: 'UTR999999999' })).body.data.status).toBe('submitted');
    expect((await db('payments').where({ order_id: oa }).first()).status).toBe('submitted');
    const reuse = await b.post(`/checkout/orders/${ob}/upi`, { utr: 'UTR999999999' });
    expect(reuse.status).toBe(422);
    // Students can't touch each other's orders.
    expect((await b.post(`/checkout/orders/${oa}/upi`, { utr: 'UTR111111111' })).status).toBe(404);
  });
});

describe('free orders and coupon limits', () => {
  it('a 100% coupon enrolls immediately and a single-use coupon only works once', async () => {
    const a = await student('a@gmail.com');
    const free = await a.post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'upi', couponCode: 'FREE' });
    expect(free.body.data).toMatchObject({ status: 'paid', total: 0 });

    const once = await a.post('/checkout/orders', { itemType: 'course', slug: 'web', method: 'upi', couponCode: 'ONCE' });
    const oid = once.body.data.orderId;
    await db('unclaimed_payments').insert({ utr: 'UTR555555555', amount_paise: 799000 });
    expect((await a.post(`/checkout/orders/${oid}/upi`, { utr: 'UTR555555555' })).body.data.status).toBe('paid');

    const b = await student('b@gmail.com');
    const res = await b.post('/checkout/quote', { itemType: 'course', slug: 'web', couponCode: 'ONCE' });
    expect(res.body.error.fields.couponCode[0]).toMatch(/fully used/);
  });
});
