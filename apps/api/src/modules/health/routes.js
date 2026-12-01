import { Router } from 'express';

/** @param {import('knex').Knex} db */
export function healthRoutes(db) {
  const r = Router();
  r.get('/healthz', async (_req, res) => {
    try {
      await db.raw('select 1');
      res.json({ status: 'ok', db: 'ok' });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'down' });
    }
  });
  return r;
}
