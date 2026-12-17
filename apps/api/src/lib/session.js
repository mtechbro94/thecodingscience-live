import { ensureCsrfToken } from '../middleware/csrf.js';

/**
 * Rotate the session id (prevents fixation) and store the new identity.
 * @param {import('express').Request} req
 * @param {Partial<import('express-session').SessionData>} data
 * @param {{ maxAgeMs?: number }} [opts]
 */
export function startSession(req, data, opts = {}) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      Object.assign(req.session, data);
      if (opts.maxAgeMs) req.session.cookie.maxAge = opts.maxAgeMs;
      ensureCsrfToken(req);
      req.session.save((e) => (e ? reject(e) : resolve(undefined)));
    });
  });
}

/** Drop the identity but keep a fresh anonymous session (so CSRF keeps working). @param {import('express').Request} req */
export function resetSession(req) {
  return new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve(undefined))));
}

/** @param {import('express').Request} req */
export function destroySession(req) {
  return new Promise((resolve) => req.session.destroy(() => resolve(undefined)));
}

/**
 * Log a user out everywhere (password reset, deactivation).
 * @param {import('knex').Knex} db
 * @param {number} userId
 */
export async function destroyUserSessions(db, userId) {
  await db('sessions').whereRaw(`(sess->>'userId')::bigint = ? OR (sess->>'pendingOtpUserId')::bigint = ?`, [userId, userId]).del();
}
