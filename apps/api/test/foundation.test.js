import { afterAll, describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { agentWithCsrf, app, closeAll, db } from './helpers.js';
import { validate } from '../src/middleware/validate.js';
import { requireRole } from '../src/middleware/requireRole.js';
import { errorHandler } from '../src/middleware/errors.js';
import { PgRateLimitStore } from '../src/middleware/rateLimit.js';

afterAll(closeAll);

describe('platform', () => {
  it('GET /healthz checks the database', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
  });

  it('serves robots.txt allowing AI search bots while hiding private areas', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.text).toContain('User-agent: GPTBot');
    expect(res.text).toContain('User-agent: ClaudeBot');
    expect(res.text).toContain('User-agent: PerplexityBot');
    expect(res.text).toContain('Allow: /');
    expect(res.text).toContain('Disallow: /admin');
    expect(res.text).toContain('Sitemap:');
  });

  it('serves sitemap.xml with public URLs', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/xml/);
    expect(res.text).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(res.text).toContain('/courses</loc>');
    expect(res.text).toContain('/careers</loc>');
  });

  it('returns the standard error shape for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('not_found');
  });

  it('sets security headers', async () => {
    const res = await request(app).get('/healthz');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('session + csrf', () => {
  it('GET /auth/me returns an anonymous user and a csrf token, and sets an httpOnly cookie', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.user).toBeNull();
    expect(res.body.data.csrfToken).toMatch(/^[\w-]{20,}$/);
    expect(res.headers['set-cookie'][0]).toMatch(/tcs\.sid=.*HttpOnly/i);
  });

  it('rejects state-changing requests without the csrf header', async () => {
    const { agent } = await agentWithCsrf();
    const res = await agent.post('/api/v1/auth/logout');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('csrf_invalid');
  });

  it('accepts them with the token from /auth/me', async () => {
    const { agent, csrf } = await agentWithCsrf();
    const res = await agent.post('/api/v1/auth/logout').set('X-CSRF-Token', csrf);
    expect(res.status).toBe(204);
  });

  it('persists sessions in Postgres', async () => {
    await agentWithCsrf();
    const row = await db('sessions').count({ n: '*' }).first();
    expect(Number(row?.n)).toBeGreaterThan(0);
  });
});

describe('middleware units', () => {
  /** @param {(app: import('express').Express) => void} mount */
  const mini = (mount) => {
    const a = express();
    a.use(express.json());
    mount(a);
    a.use(errorHandler);
    return a;
  };

  it('validate() returns 422 with per-field messages and passes parsed data on', async () => {
    const a = mini((x) => x.post('/t', validate('body', z.object({ n: z.coerce.number().int() })), (_req, res) => res.json(res.locals.body)));
    const bad = await request(a).post('/t').send({ n: 'x' });
    expect(bad.status).toBe(422);
    expect(bad.body.error.fields.n).toBeDefined();
    const ok = await request(a).post('/t').send({ n: '7' });
    expect(ok.body).toEqual({ n: 7 });
  });

  it('requireRole() distinguishes 401 from 403', async () => {
    const as = (/** @type {any} */ session) => mini((x) => {
      x.use((req, _res, next) => { req.session = session; next(); });
      x.get('/admin', requireRole('admin'), (_req, res) => res.json({ ok: true }));
    });
    expect((await request(as({})).get('/admin')).status).toBe(401);
    expect((await request(as({ userId: 1, role: 'student' })).get('/admin')).status).toBe(403);
    expect((await request(as({ userId: 1, role: 'admin' })).get('/admin')).status).toBe(200);
  });

  it('PgRateLimitStore counts hits within a window and resets after it', async () => {
    const store = new PgRateLimitStore(db, 'test');
    store.init(/** @type {any} */ ({ windowMs: 200 }));
    expect((await store.increment('k')).totalHits).toBe(1);
    expect((await store.increment('k')).totalHits).toBe(2);
    await new Promise((r) => setTimeout(r, 250));
    expect((await store.increment('k')).totalHits).toBe(1);
  });
});
