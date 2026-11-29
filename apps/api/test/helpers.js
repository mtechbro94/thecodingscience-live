import request from 'supertest';
import { createApp } from '../src/app.js';
import { db } from '../src/db/knex.js';
import { pgPool } from '../src/db/pool.js';
import { memoryMailer } from '../src/services/mailer.js';
import { hashPassword } from '../src/lib/passwords.js';
import { razorpayGateway } from '../src/services/razorpay.js';
import { localStorage } from '../src/services/storage.js';
import { tmpdir } from 'node:os';
import path from 'node:path';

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

/** Local-disk storage in a temp dir; signed URLs point at http://api.test so tests strip the origin. */
export const storage = localStorage({ dir: path.join(tmpdir(), 'tcs-test-uploads'), apiOrigin: 'http://api.test', secret: 'test-upload-secret-123' });

export const app = createApp({ db, pool: pgPool, mailer, google, razorpay, storage });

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

/**
 * A signed-in client with JSON helpers. Roles sign in through their real flows
 * (admin password, trainer password + OTP from the memory mailer, student via stubbed Google).
 * @param {'student'|'trainer'|'admin'} role @param {string} email
 */
export async function signIn(role, email) {
  const { agent, csrf } = await agentWithCsrf();
  if (role === 'admin') {
    await createUser({ email, role, password: 'admin-pass-123' });
    await agent.post('/api/v1/auth/admin/login').set('X-CSRF-Token', csrf).send({ email, password: 'admin-pass-123' }).expect(200);
  } else if (role === 'trainer') {
    await createUser({ email, role, password: 'trainer-pass-123' });
    const login = await agent.post('/api/v1/auth/trainer/login').set('X-CSRF-Token', csrf).send({ email, password: 'trainer-pass-123' }).expect(200);
    const code = mailer.sent.filter((m) => m.to === email).at(-1)?.text.match(/\b(\d{6})\b/)?.[1];
    await agent.post('/api/v1/auth/trainer/verify-otp').set('X-CSRF-Token', login.body.data.csrfToken).send({ code }).expect(200);
  } else {
    google.next = { sub: `g-${email}`, email, emailVerified: true, name: email.split('@')[0] };
    await agent.get('/api/v1/auth/google');
    await agent.get('/api/v1/auth/google/callback?code=c&state=state-123');
  }
  const me = await agent.get('/api/v1/auth/me');
  const token = me.body.data.csrfToken;
  const userId = me.body.data.user.id;
  /** @param {'get'|'post'|'patch'|'put'|'delete'} method @param {string} path @param {object} [body] */
  const call = (method, path, body) => {
    const req = agent[method](`/api/v1${path}`);
    return method === 'get' ? req : req.set('X-CSRF-Token', token).send(body ?? {});
  };
  return {
    agent, userId,
    get: (/** @type {string} */ p) => call('get', p),
    post: (/** @type {string} */ p, /** @type {object} */ b) => call('post', p, b),
    patch: (/** @type {string} */ p, /** @type {object} */ b) => call('patch', p, b),
    put: (/** @type {string} */ p, /** @type {object} */ b) => call('put', p, b),
    del: (/** @type {string} */ p) => call('delete', p),
  };
}

/** Truncate everything the dashboard tests touch. */
export async function resetAll() {
  await db.raw(`TRUNCATE users, media, courses, career_tracks, combo_programs, coupons, orders, unclaimed_payments, blogs,
    content_blocks, settings, translations, success_stories, internships, trainer_positions, internship_applications, trainer_applications,
    contact_messages, newsletter_subscribers, notifications, rate_limits, sessions, audit_log RESTART IDENTITY CASCADE`);
  mailer.sent.length = 0;
}
