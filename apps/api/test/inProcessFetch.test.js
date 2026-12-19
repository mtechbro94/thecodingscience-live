import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { describe, expect, it } from 'vitest';
import { createInProcessFetch, INTERNAL_SSR_SOCKET } from '../src/inProcessFetch.js';

describe('createInProcessFetch', () => {
  it('dispatches GET, POST JSON, query params, and 404 directly through Express in-process', async () => {
    const app = express();
    app.use(helmet());
    app.use(cors({ origin: 'https://thecodingscience.com', credentials: true }));
    app.use(express.json());

    app.get('/api/v1/tracks', (req, res) => {
      expect(Boolean(/** @type {any} */ (req.socket)?.[INTERNAL_SSR_SOCKET])).toBe(true);
      res.set('Cache-Control', 'public, max-age=60');
      res.json({ data: [{ slug: 'ai-explorers', q: req.query.q ?? null }] });
    });

    app.post('/api/v1/echo', (req, res) => {
      res.status(201).json({ received: req.body });
    });

    app.use((_req, res) => res.status(404).json({ error: { code: 'not_found', message: 'Course not found' } }));

    const localFetch = createInProcessFetch(app);

    const getRes = await localFetch('http://127.0.0.1:4000/api/v1/tracks?q=ai', { headers: { Accept: 'application/json' } });
    expect(getRes.status).toBe(200);
    expect(getRes.ok).toBe(true);
    expect(getRes.headers.get('cache-control')).toBe('public, max-age=60');
    expect(await getRes.json()).toEqual({ data: [{ slug: 'ai-explorers', q: 'ai' }] });

    const postRes = await localFetch('http://127.0.0.1:4000/api/v1/echo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hello: 'hostinger' }),
    });
    expect(postRes.status).toBe(201);
    expect(await postRes.json()).toEqual({ received: { hello: 'hostinger' } });

    const notFoundRes = await localFetch('http://127.0.0.1:4000/api/v1/courses/missing');
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.ok).toBe(false);
    expect(await notFoundRes.json()).toEqual({ error: { code: 'not_found', message: 'Course not found' } });
  });
});
