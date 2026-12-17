import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { agentWithCsrf, closeAll, createUser, db, google, mailer, resetDb } from './helpers.js';

afterAll(closeAll);
beforeEach(resetDb);

/** @param {any} agent @param {string} csrf @param {string} path @param {object} body */
const post = (agent, csrf, path, body) => agent.post(`/api/v1/auth${path}`).set('X-CSRF-Token', csrf).send(body);

describe('admin login', () => {
  it('signs in, rotates the session, and audits', async () => {
    const admin = await createUser({ email: 'admin@x.com', role: 'admin', password: 'secret-pass' });
    const { agent, csrf } = await agentWithCsrf();
    const res = await post(agent, csrf, '/admin/login', { email: 'ADMIN@x.com', password: 'secret-pass' });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.password_hash).toBeUndefined();
    expect(res.body.data.csrfToken).not.toBe(csrf); // new session, new token

    const me = await agent.get('/api/v1/auth/me');
    expect(me.body.data.user.email).toBe('admin@x.com');
    expect(await db('audit_log').where({ action: 'auth.login', actor_id: admin.id }).first()).toBeTruthy();
  });

  it('rejects wrong passwords and non-admins with the same message', async () => {
    await createUser({ email: 'admin@x.com', role: 'admin', password: 'secret-pass' });
    await createUser({ email: 'trainer@x.com', role: 'trainer', password: 'secret-pass' });
    const { agent, csrf } = await agentWithCsrf();
    const wrong = await post(agent, csrf, '/admin/login', { email: 'admin@x.com', password: 'nope' });
    const role = await post(agent, csrf, '/admin/login', { email: 'trainer@x.com', password: 'secret-pass' });
    expect(wrong.status).toBe(401);
    expect(role.status).toBe(401);
    expect(wrong.body.error.message).toBe(role.body.error.message);
  });

  it('verifies legacy PHP $2y$ hashes and re-hashes them', async () => {
    const legacy = (await bcrypt.hash('old-pass', 10)).replace(/^\$2b\$/, '$2y$');
    const admin = await createUser({ email: 'old@x.com', role: 'admin', hash: legacy });
    const { agent, csrf } = await agentWithCsrf();
    expect((await post(agent, csrf, '/admin/login', { email: 'old@x.com', password: 'old-pass' })).status).toBe(200);
    const { password_hash: hash } = await db('users').where({ id: admin.id }).first();
    expect(hash.startsWith('$2b$12$')).toBe(true);
  });

  it('rate-limits to 5 attempts per 15 minutes per IP + email', async () => {
    const { agent, csrf } = await agentWithCsrf();
    for (let i = 0; i < 5; i++) await post(agent, csrf, '/admin/login', { email: 'a@x.com', password: 'x' });
    const res = await post(agent, csrf, '/admin/login', { email: 'a@x.com', password: 'x' });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('rate_limited');
  });

  it('logs a deactivated user out on their next request', async () => {
    const admin = await createUser({ email: 'admin@x.com', role: 'admin', password: 'secret-pass' });
    const { agent, csrf } = await agentWithCsrf();
    await post(agent, csrf, '/admin/login', { email: 'admin@x.com', password: 'secret-pass' });
    await db('users').where({ id: admin.id }).update({ status: 'deactivated' });
    const me = await agent.get('/api/v1/auth/me');
    expect(me.body.data.user).toBeNull();
  });
});

describe('trainer login (password → OTP)', () => {
  /** @param {any} agent @param {string} csrf */
  async function passwordStep(agent, csrf) {
    const res = await post(agent, csrf, '/trainer/login', { email: 't@x.com', password: 'trainer-pass' });
    const code = mailer.sent.at(-1)?.text.match(/\b(\d{6})\b/)?.[1];
    return { res, code, csrf: res.body.data?.csrfToken };
  }

  it('emails a code, grants nothing until it is verified, then signs in', async () => {
    await createUser({ email: 't@x.com', role: 'trainer', password: 'trainer-pass' });
    const start = await agentWithCsrf();
    const { res, code, csrf } = await passwordStep(start.agent, start.csrf);
    expect(res.status).toBe(200);
    expect(code).toMatch(/^\d{6}$/);
    expect(mailer.sent.at(-1)?.to).toBe('t@x.com');

    const pending = await start.agent.get('/api/v1/auth/me');
    expect(pending.body.data.user).toBeNull();
    expect(pending.body.data.otpPending).toBe(true);

    const ok = await post(start.agent, csrf, '/trainer/verify-otp', { code });
    expect(ok.status).toBe(200);
    expect(ok.body.data.redirectTo).toBe('/trainer');
    expect((await start.agent.get('/api/v1/auth/me')).body.data.user.role).toBe('trainer');

    // Codes are single-use and stored only as hashes.
    const row = await db('otp_codes').first();
    expect(row.used_at).not.toBeNull();
    expect(row.code_hash).not.toContain(code);
  });

  it('invalidates the code after 5 wrong attempts', async () => {
    await createUser({ email: 't@x.com', role: 'trainer', password: 'trainer-pass' });
    const start = await agentWithCsrf();
    const { code, csrf } = await passwordStep(start.agent, start.csrf);
    const wrong = code === '000000' ? '111111' : '000000';
    for (let i = 0; i < 4; i++) {
      expect((await post(start.agent, csrf, '/trainer/verify-otp', { code: wrong })).status).toBe(422);
    }
    expect((await post(start.agent, csrf, '/trainer/verify-otp', { code: wrong })).status).toBe(401);
    expect((await post(start.agent, csrf, '/trainer/verify-otp', { code })).status).toBe(401);
  });

  it('rejects expired codes', async () => {
    await createUser({ email: 't@x.com', role: 'trainer', password: 'trainer-pass' });
    const start = await agentWithCsrf();
    const { code, csrf } = await passwordStep(start.agent, start.csrf);
    await db('otp_codes').update({ expires_at: db.raw(`now() - interval '1 minute'`) });
    const res = await post(start.agent, csrf, '/trainer/verify-otp', { code });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/expired/);
  });

  it('blocks unapproved trainers', async () => {
    await createUser({ email: 't@x.com', role: 'trainer', password: 'trainer-pass', approved: false });
    const start = await agentWithCsrf();
    const { res } = await passwordStep(start.agent, start.csrf);
    expect(res.status).toBe(403);
    expect(mailer.sent).toHaveLength(0);
  });

  it('requires the password step before verify', async () => {
    const { agent, csrf } = await agentWithCsrf();
    expect((await post(agent, csrf, '/trainer/verify-otp', { code: '123456' })).status).toBe(401);
  });

  it('does not count wrong trainer passwords toward the OTP send limit', async () => {
    await createUser({ email: 't@x.com', role: 'trainer', password: 'trainer-pass' });
    const start = await agentWithCsrf();
    for (let i = 0; i < 3; i++) {
      expect((await post(start.agent, start.csrf, '/trainer/login', { email: 't@x.com', password: 'wrong' })).status).toBe(401);
    }
    const { res, code } = await passwordStep(start.agent, start.csrf);
    expect(res.status).toBe(200);
    expect(code).toMatch(/^\d{6}$/);
  });

  it('reports googleConfigured on /auth/me', async () => {
    const { agent } = await agentWithCsrf();
    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    expect(typeof me.body.data.googleConfigured).toBe('boolean');
  });
});

describe('student Google login', () => {
  /** @param {any} agent */
  async function googleFlow(agent, next = '') {
    const start = await agent.get(`/api/v1/auth/google${next ? `?next=${encodeURIComponent(next)}` : ''}`);
    expect(start.status).toBe(302);
    expect(start.headers.location).toContain('accounts.google.com');
    return agent.get('/api/v1/auth/google/callback?code=abc&state=state-123');
  }

  it('creates a student and redirects to the dashboard', async () => {
    google.next = { sub: 'g-new', email: 'new@gmail.com', emailVerified: true, name: 'New Student' };
    const { agent } = await agentWithCsrf();
    const cb = await googleFlow(agent);
    expect(cb.status).toBe(302);
    expect(cb.headers.location).toBe('http://localhost:5173/dashboard');
    const me = await agent.get('/api/v1/auth/me');
    expect(me.body.data.user).toMatchObject({ email: 'new@gmail.com', role: 'student' });
  });

  it('links a legacy student by email and honours a safe ?next', async () => {
    const legacy = await createUser({ email: 'old@gmail.com', role: 'student', password: 'whatever' });
    google.next = { sub: 'g-old', email: 'old@gmail.com', emailVerified: true, name: 'Old' };
    const { agent } = await agentWithCsrf();
    const cb = await googleFlow(agent, '/courses/python');
    expect(cb.headers.location).toBe('http://localhost:5173/courses/python');
    expect((await db('users').where({ id: legacy.id }).first()).google_sub).toBe('g-old');
  });

  it('ignores open-redirect ?next values', async () => {
    google.next = { sub: 'g-2', email: 's2@gmail.com', emailVerified: true, name: 'S' };
    const { agent } = await agentWithCsrf();
    const cb = await googleFlow(agent, '//evil.com');
    expect(cb.headers.location).toBe('http://localhost:5173/dashboard');
  });

  it('refuses to turn a trainer email into a student session', async () => {
    await createUser({ email: 'trainer@gmail.com', role: 'trainer', password: 'p' });
    google.next = { sub: 'g-3', email: 'trainer@gmail.com', emailVerified: true, name: 'T' };
    const { agent } = await agentWithCsrf();
    const cb = await googleFlow(agent);
    expect(cb.headers.location).toMatch(/\/login\?error=.*trainer/);
    expect((await agent.get('/api/v1/auth/me')).body.data.user).toBeNull();
  });

  it('rejects a callback whose state does not match', async () => {
    const { agent } = await agentWithCsrf();
    await agent.get('/api/v1/auth/google');
    const cb = await agent.get('/api/v1/auth/google/callback?code=abc&state=forged');
    expect(cb.headers.location).toMatch(/\/login\?error=/);
  });
});

describe('password reset', () => {
  it('emails a one-time link that sets a new password and ends other sessions', async () => {
    await createUser({ email: 'admin@x.com', role: 'admin', password: 'old-password' });
    const other = await agentWithCsrf();
    await post(other.agent, other.csrf, '/admin/login', { email: 'admin@x.com', password: 'old-password' });

    const { agent, csrf } = await agentWithCsrf();
    const res = await post(agent, csrf, '/forgot-password', { email: 'admin@x.com' });
    expect(res.status).toBe(200);
    const token = decodeURIComponent(mailer.sent.at(-1)?.text.match(/token=([^\s]+)/)?.[1] ?? '');
    expect(token.length).toBeGreaterThan(20);

    expect((await post(agent, csrf, '/reset-password', { token, password: 'brand-new-pass' })).status).toBe(200);
    expect((await post(agent, csrf, '/reset-password', { token, password: 'another-pass' })).status).toBe(400);
    expect((await other.agent.get('/api/v1/auth/me')).body.data.user).toBeNull();
    expect((await post(agent, csrf, '/admin/login', { email: 'admin@x.com', password: 'brand-new-pass' })).status).toBe(200);
  });

  it('answers the same for unknown emails and students, without sending mail', async () => {
    await createUser({ email: 's@gmail.com', role: 'student' });
    const { agent, csrf } = await agentWithCsrf();
    const a = await post(agent, csrf, '/forgot-password', { email: 'nobody@x.com' });
    const b = await post(agent, csrf, '/forgot-password', { email: 's@gmail.com' });
    expect(a.body).toEqual(b.body);
    expect(mailer.sent).toHaveLength(0);
  });
});
