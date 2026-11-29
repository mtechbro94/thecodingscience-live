import request from 'supertest';
import { createApp } from '../src/app.js';
import { db } from '../src/db/knex.js';
import { pgPool } from '../src/db/pool.js';

export { db };
export const app = createApp({ db, pool: pgPool });

/** A cookie-keeping agent that has already fetched its CSRF token. */
export async function agentWithCsrf() {
  const agent = request.agent(app);
  const res = await agent.get('/api/v1/auth/me');
  return { agent, csrf: res.body.data.csrfToken };
}

export async function closeAll() {
  await Promise.allSettled([db.destroy(), pgPool.end()]);
}
