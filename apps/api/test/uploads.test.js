import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { agentWithCsrf, closeAll, db, resetAll, signIn } from './helpers.js';

afterAll(closeAll);
beforeEach(resetAll);

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a5d70000000049454e44ae426082', 'hex');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');

/** presign → PUT → complete. @param {any} c client with post() and agent @param {string} purpose @param {Buffer} body @param {string} mime */
async function upload(c, purpose, body, mime) {
  const pre = await c.post('/uploads/presign', { purpose, mime, size: body.length, filename: 'f' });
  if (pre.status !== 200) return { pre };
  const put = await c.agent.put(pre.body.data.url.replace('http://api.test', '')).set('Content-Type', mime).send(body);
  const done = await c.post('/uploads/complete', { key: pre.body.data.key });
  return { pre, put, done };
}

describe('uploads', () => {
  it('uploads an avatar and serves it publicly', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    const { put, done } = await upload(s, 'avatar', PNG, 'image/png');
    expect(put?.status).toBe(200);
    expect(done?.status).toBe(201);
    expect(done?.body.data).toMatchObject({ mime: 'image/png', size: PNG.length, is_private: false });
    const set = await s.post('/me/avatar', { mediaId: done?.body.data.id });
    expect(set.body.data.avatarUrl).toMatch(/^http:\/\/api\.test\/media\/public\/avatar\//);
    const file = await s.agent.get(set.body.data.avatarUrl.replace('http://api.test', ''));
    expect(file.status).toBe(200);
    expect(file.headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect((await s.get('/me/profile')).body.data.avatar_url).toBe(set.body.data.avatarUrl);
  });

  it('enforces type, size and role per purpose', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    expect((await s.post('/uploads/presign', { purpose: 'avatar', mime: 'application/pdf', size: 10 })).status).toBe(422);
    expect((await s.post('/uploads/presign', { purpose: 'avatar', mime: 'image/png', size: 3 * 1024 * 1024 })).status).toBe(422);
    expect((await s.post('/uploads/presign', { purpose: 'cover', mime: 'image/png', size: 10 })).status).toBe(403);
  });

  it('rejects tampered links, oversized bodies and keys from another session', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    const pre = await s.post('/uploads/presign', { purpose: 'avatar', mime: 'image/png', size: 10 });
    const url = pre.body.data.url.replace('http://api.test', '');
    expect((await s.agent.put(url.replace('size=10', 'size=999999')).set('Content-Type', 'image/png').send(PNG)).status).toBe(403);
    expect((await s.agent.put(url).set('Content-Type', 'image/png').send(PNG)).status).toBe(400); // PNG is > 10 bytes
    expect((await s.post('/uploads/complete', { key: pre.body.data.key })).status).toBe(400); // nothing stored
    const other = await signIn('student', 'b@gmail.com');
    expect((await other.post('/uploads/complete', { key: pre.body.data.key })).status).toBe(403);
  });

  it('rejects spoofed file content whose magic bytes do not match its MIME type', async () => {
    const s = await signIn('student', 'stu@gmail.com');
    const htmlPayload = Buffer.from('<html><script>alert(1)</script></html>');
    const { put, done } = await upload(s, 'avatar', htmlPayload, 'image/png');
    expect(put?.status).toBe(200);
    expect(done?.status).toBe(400);
  });

  it('lets anonymous applicants attach a private résumé that only admins can open', async () => {
    const [job] = await db('internships').insert({ title: 'Web intern' }).returning('id');
    const { agent, csrf } = await agentWithCsrf();
    const anon = { agent, post: (/** @type {string} */ p, /** @type {object} */ b) => agent.post(`/api/v1${p}`).set('X-CSRF-Token', csrf).send(b) };
    const { done } = await upload(anon, 'resume', PDF, 'application/pdf');
    expect(done?.body.data).toMatchObject({ is_private: true, url: '' });
    const res = await anon.post(`/internships/${job.id}/applications`, { name: 'Anu', email: 'anu@x.com', resumeMediaId: done?.body.data.id });
    expect(res.status).toBe(201);

    // Someone else cannot attach that file.
    const s = await signIn('student', 'stu@gmail.com');
    expect((await s.post(`/internships/${job.id}/applications`, { name: 'S', email: 's@x.com', resumeMediaId: done?.body.data.id })).status).toBe(422);

    const admin = await signIn('admin', 'admin@x.com');
    const app = (await admin.get('/admin/applications?kind=internship')).body.data[0];
    expect(app.resume_media_id).toBe(done?.body.data.id);
    const link = await admin.get(`/media/${app.resume_media_id}/url`);
    const file = await admin.agent.get(link.body.data.url.replace('http://api.test', ''));
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toMatch(/pdf/);
    expect((await s.get(`/media/${app.resume_media_id}/url`)).status).toBe(403);
  });

  it('attaches uploaded files to course resources and covers', async () => {
    const admin = await signIn('admin', 'admin@x.com');
    const [course] = await db('courses').insert({ slug: 'py', title: 'Python', price_paise: 1 }).returning('id');
    const file = await upload(admin, 'resource', PDF, 'application/pdf');
    const res = await admin.post(`/admin/courses/${course.id}/resources`, { title: 'Notes', mediaId: file.done?.body.data.id });
    expect(res.body.data).toMatchObject({ title: 'Notes', file_type: 'pdf' });
    expect(res.body.data.url).toMatch(/\/media\/public\/resource\//);
    expect((await admin.post(`/admin/courses/${course.id}/resources`, { title: 'Nothing' })).status).toBe(422);

    const cover = await upload(admin, 'cover', PNG, 'image/png');
    await admin.patch(`/admin/courses/${course.id}`, { coverMediaId: cover.done?.body.data.id }).expect(200);
    expect((await admin.get(`/admin/courses/${course.id}`)).body.data.cover_url).toMatch(/\/media\/public\/cover\//);
    // A résumé id can't be used as a cover.
    expect((await admin.patch(`/admin/courses/${course.id}`, { coverMediaId: file.done?.body.data.id })).status).toBe(422);
  });
});
