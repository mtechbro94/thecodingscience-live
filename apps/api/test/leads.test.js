import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { agentWithCsrf, closeAll, db, mailer, resetAll, signIn } from './helpers.js';

afterAll(closeAll);

/** @type {number} */
let courseId;
beforeEach(async () => {
  await resetAll();
  [{ id: courseId }] = await db('courses').insert({ slug: 'python', title: 'Python', price_paise: 500000, status: 'published' }).returning('id');
  await db('coupons').insert({ code: 'FREE', type: 'pct', value: 100 });
});

/** Submit the public demo-class form. @param {object} [extra] */
async function demoRequest(extra = {}) {
  const { agent, csrf } = await agentWithCsrf();
  return agent.post('/api/v1/demo-requests').set('X-CSRF-Token', csrf)
    .send({ courseSlug: 'python', name: 'Meera', email: 'meera@x.com', phone: '+91 98765 43210', preferredTime: 'Evenings', ...extra });
}

describe('demo leads', () => {
  it('creates a lead from the demo form and folds repeat requests into its timeline', async () => {
    expect((await demoRequest()).status).toBe(201);
    expect((await demoRequest({ preferredTime: 'Saturday' })).status).toBe(201);
    const leads = await db('leads');
    expect(leads).toHaveLength(1);
    expect(leads[0]).toMatchObject({ source: 'demo_form', stage: 'new', course_id: courseId, email: 'meera@x.com' });
    const kinds = await db('lead_activities').where({ lead_id: leads[0].id }).orderBy('id').pluck('body');
    expect(kinds).toEqual(['Free demo class request: Python', 'Asked for a demo again (prefers Saturday)']);
    expect(await db('contact_messages')).toHaveLength(0);
  });

  it('is admin only', async () => {
    const { agent } = await agentWithCsrf();
    expect((await agent.get('/api/v1/admin/leads')).status).toBe(401);
    for (const role of /** @type {const} */ (['student', 'trainer'])) {
      const u = await signIn(role, `${role}@x.com`);
      expect((await u.get('/admin/leads')).status).toBe(403);
    }
  });

  it('moves leads through stages with the rules and a timeline', async () => {
    await demoRequest();
    const a = await signIn('admin', 'admin@x.com');
    const list = await a.get('/admin/leads');
    expect(list.body.meta.counts).toMatchObject({ new: 1, contacted: 0, due: 0 });
    const id = list.body.data[0].id;
    expect(list.body.data[0]).toMatchObject({ course_title: 'Python', follow_up_due: false });

    const yesterday = new Date(Date.now() - 864e5).toISOString();
    expect((await a.patch(`/admin/leads/${id}`, { stage: 'contacted', followUpAt: yesterday })).body.data.stage).toBe('contacted');
    expect((await a.get('/admin/leads?due=1')).body.data.map((/** @type {any} */ l) => l.id)).toEqual([id]);

    // A PATCH that doesn't send followUpAt keeps it.
    await a.patch(`/admin/leads/${id}`, { assignedTo: a.userId });
    expect((await db('leads').where({ id }).first()).follow_up_at).not.toBeNull();

    const noDate = await a.patch(`/admin/leads/${id}`, { stage: 'demo_scheduled' });
    expect(noDate.status).toBe(422);
    expect(noDate.body.error.fields.demoAt).toBeTruthy();
    const demoAt = new Date(Date.now() + 2 * 864e5).toISOString();
    expect((await a.patch(`/admin/leads/${id}`, { stage: 'demo_scheduled', demoAt })).body.data.stage).toBe('demo_scheduled');

    expect((await a.patch(`/admin/leads/${id}`, { stage: 'lost' })).status).toBe(422);
    const lost = await a.patch(`/admin/leads/${id}`, { stage: 'lost', lostReason: 'Price too high' });
    expect(lost.body.data).toMatchObject({ stage: 'lost', lost_reason: 'Price too high' });
    expect((await a.get('/admin/leads?due=1')).body.data).toHaveLength(0);

    const note = await a.post(`/admin/leads/${id}/notes`, { body: 'Call again in January' });
    expect(note.status).toBe(201);
    expect(note.body.data.activities.map((/** @type {any} */ x) => x.kind)).toEqual(['note', 'stage', 'stage', 'update', 'stage', 'created']);
    expect(note.body.data.activities[1]).toMatchObject({ from_stage: 'demo_scheduled', to_stage: 'lost', body: 'Price too high', actor_name: 'admin' });

    expect((await a.patch(`/admin/leads/${id}`, { assignedTo: (await signIn('trainer', 't@x.com')).userId })).status).toBe(422);
  });

  it('adds leads by hand and needs an email or a phone number', async () => {
    const a = await signIn('admin', 'admin@x.com');
    const bad = await a.post('/admin/leads', { name: 'Walk In', source: 'walk_in' });
    expect(bad.status).toBe(422);
    const ok = await a.post('/admin/leads', { name: 'Walk In', source: 'walk_in', phone: '98765 43210', courseId });
    expect(ok.status).toBe(201);
    expect(ok.body.data).toMatchObject({ stage: 'new', source: 'walk_in', assigned_to: a.userId, course_title: 'Python' });
  });

  it('closes the lead as enrolled when the same email pays for the course', async () => {
    await demoRequest({ email: 'stu@gmail.com' });
    const s = await signIn('student', 'stu@gmail.com');
    const order = await s.post('/checkout/orders', { itemType: 'course', slug: 'python', method: 'razorpay', couponCode: 'FREE' });
    expect(order.body.data.status).toBe('paid');
    const lead = await db('leads').where({ email: 'stu@gmail.com' }).first();
    expect(lead).toMatchObject({ stage: 'enrolled', user_id: s.userId });
    expect(await db('lead_activities').where({ lead_id: lead.id, to_stage: 'enrolled' }).first()).toMatchObject({ body: 'Paid for the course' });
    expect(mailer.sent.length).toBeGreaterThan(0);
  });
});
