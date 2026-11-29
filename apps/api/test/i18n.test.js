import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, closeAll, db, resetAll, signIn } from './helpers.js';

afterAll(closeAll);

describe('translations', () => {
  /** @type {number} */ let courseId;
  beforeEach(async () => {
    await resetAll();
    const [c] = await db('courses').insert({ slug: 'python-basics', title: 'Python Basics', summary: 'Learn Python', description_md: '# Hello', status: 'published', price_paise: 100000 }).returning('id');
    courseId = c.id;
  });

  it('serves Hindi fields with English fallback', async () => {
    const admin = await signIn('admin', 'admin@example.com');
    const put = await admin.put(`/admin/translations/course/${courseId}`, { fields: { title: 'पायथन की शुरुआत', description_md: '# नमस्ते' } });
    expect(put.status).toBe(200);
    expect(put.body.data.values.title).toBe('पायथन की शुरुआत');

    const hi = await request(app).get('/api/v1/courses/python-basics?locale=hi');
    expect(hi.body.data.title).toBe('पायथन की शुरुआत');
    expect(hi.body.data.summary).toBe('Learn Python');
    expect(hi.body.data.description_html).toContain('नमस्ते');
    const list = await request(app).get('/api/v1/courses?locale=hi');
    expect(list.body.data[0].title).toBe('पायथन की शुरुआत');
    const en = await request(app).get('/api/v1/courses/python-basics');
    expect(en.body.data.title).toBe('Python Basics');

    // Empty string removes the translation.
    await admin.put(`/admin/translations/course/${courseId}`, { fields: { title: '' } });
    const after = await request(app).get('/api/v1/courses/python-basics?locale=hi');
    expect(after.body.data.title).toBe('Python Basics');
  });

  it('shows the Hindi item title at checkout', async () => {
    await db('translations').insert({ entity_type: 'course', entity_id: courseId, locale: 'hi', field: 'title', value: 'पायथन की शुरुआत' });
    const student = await signIn('student', 'learner@example.com');
    const hi = await student.post('/checkout/quote?locale=hi', { itemType: 'course', slug: 'python-basics' });
    expect(hi.status).toBe(200);
    expect(hi.body.data.item.title).toBe('पायथन की शुरुआत');
    const en = await student.post('/checkout/quote', { itemType: 'course', slug: 'python-basics' });
    expect(en.body.data.item.title).toBe('Python Basics');
  });

  it('rejects unknown fields and non-admins', async () => {
    const admin = await signIn('admin', 'admin@example.com');
    const bad = await admin.put(`/admin/translations/course/${courseId}`, { fields: { price_paise: '1' } });
    expect(bad.status).toBe(422);
    const missing = await admin.put('/admin/translations/course/999999', { fields: { title: 'x' } });
    expect(missing.status).toBe(404);
    const trainer = await signIn('trainer', 'trainer@example.com');
    const res = await trainer.put(`/admin/translations/course/${courseId}`, { fields: { title: 'x' } });
    expect(res.status).toBe(403);
  });
});
