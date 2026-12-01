import { randomBytes, timingSafeEqual } from 'node:crypto';
import { AppError } from './errors.js';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Synchronizer token stored in the session; GET /auth/me hands it to the SPA.
 * @param {import('express').Request} req
 */
export function ensureCsrfToken(req) {
  if (!req.session.csrfToken) req.session.csrfToken = randomBytes(24).toString('base64url');
  return req.session.csrfToken;
}

/** @param {string} a  @param {string} b */
function equal(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Rejects state-changing requests without a matching X-CSRF-Token header.
 * @param {{ skip?: (req: import('express').Request) => boolean }} [opts]
 * @returns {import('express').RequestHandler}
 */
export function csrfProtection(opts = {}) {
  return (req, _res, next) => {
    if (SAFE.has(req.method) || opts.skip?.(req)) return next();
    const sent = req.get('x-csrf-token');
    const expected = req.session?.csrfToken;
    if (!sent || !expected || !equal(sent, expected)) {
      return next(new AppError('csrf_invalid', 'Your session expired. Refresh the page and try again.'));
    }
    next();
  };
}
