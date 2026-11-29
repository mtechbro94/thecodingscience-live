import request from 'supertest';
import { createApp } from '../src/app.js';
import { db } from '../src/db/knex.js';
import { pgPool } from '../src/db/pool.js';
import { memoryMailer } from '../src/services/mailer.js';
import { hashPassword } from '../src/lib/passwords.js';
import { razorpayGateway } from '../src/services/razorpay.js';

export { db };
export const mailer = memoryMailer();

/** Stub Google: profile returned for the next callback is set per test. */
export const google = {
  /** @type {import('../src/services/google.js').GoogleProfile | Error} */
  next: { sub: 'g-1', email: 'student@example.com', emailVerified: true, name: 'Student' },
  configured: () => true,
  authorizationUrl: () => ({ url: 'https://accounts.google.com/o/oauth2/v2/auth?stub', state: 'state-123', codeVerifier: 'verifier' }),
  async exchangeCode() {
    if (google.next instanceof Error) throw google.next;
    return google.next;
  },
};

/** Real signature checks with test secrets; order creation stubbed (no network). */
export const RZP = { keyId: 'rzp_test_key', keySecret: 'rzp_test_secret', webhookSecret: 'rzp_webhook_secret' };
let rzpSeq = 0;
export const razorpay = {
  ...razorpayGateway(RZP),
  async createOrder() {
    rzpSeq += 1;
    return { id: `order_rzp_${rzpSeq}` };
  },
};

export const app = createApp({ db, pool: pgPool, mailer, google, razorpay });

/** A cookie-keeping agent that has already fetched its CSRF token. */
export async function agentWithCsrf() {
  const agent = request.agent(app);
  const res = await agent.get('/api/v1/auth/me');
  return { agent, csrf: res.body.data.csrfToken };
}

/** @param {{ email: string, role: 'student'|'trainer'|'admin', password?: string, status?: string, approved?: boolean, hash?: string }} u */
export async function createUser(u) {
  const [row] = await db('users')
    .insert({
      email: u.email, name: u.email.split('@')[0], role: u.role, status: u.status ?? 'active',
      password_hash: u.hash ?? (u.password ? await hashPassword(u.password) : null),
    })
    .returning('*');
  if (u.role === 'trainer') await db('trainer_profiles').insert({ user_id: row.id, is_approved: u.approved ?? true });
  return row;
}

export async function resetDb() {
  await db.raw('TRUNCATE users, rate_limits, sessions, audit_log RESTART IDENTITY CASCADE');
  mailer.sent.length = 0;
}

export async function closeAll() {
  await Promise.allSettled([db.destroy(), pgPool.end()]);
}
