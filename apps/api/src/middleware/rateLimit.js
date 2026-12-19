import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from './errors.js';
import { INTERNAL_SSR_SOCKET } from '../inProcessFetch.js';

/** Client IP for rate-limit keys; IPv6 is grouped by /56 so one user can't rotate through their range. @param {import('express').Request} req */
export const clientKey = (req) => ipKeyGenerator(req.ip ?? '');

/**
 * Postgres-backed store (implements express-rate-limit's Store) so limits hold across API instances and restarts.
 */
export class PgRateLimitStore {
  /** @param {import('knex').Knex} db  @param {string} prefix */
  constructor(db, prefix) {
    this.db = db;
    this.prefix = `${prefix}:`;
    this.windowMs = 60_000;
  }
  /** @param {import('express-rate-limit').Options} options */
  init(options) {
    this.windowMs = options.windowMs;
  }
  /** @param {string} key */
  async increment(key) {
    const { rows } = await this.db.raw(
      `INSERT INTO rate_limits (key, hits, reset_at)
       VALUES (?, 1, now() + (? * interval '1 millisecond'))
       ON CONFLICT (key) DO UPDATE SET
         hits = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.hits + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= now() THEN excluded.reset_at ELSE rate_limits.reset_at END
       RETURNING hits, reset_at`,
      [this.prefix + key, this.windowMs],
    );
    return { totalHits: rows[0].hits, resetTime: new Date(rows[0].reset_at) };
  }
  /** @param {string} key */
  async decrement(key) {
    await this.db('rate_limits').where({ key: this.prefix + key }).decrement('hits', 1);
  }
  /** @param {string} key */
  async resetKey(key) {
    await this.db('rate_limits').where({ key: this.prefix + key }).del();
  }
}

/**
 * Build a limiter. keyFn lets auth routes key on IP + email ("5 per 15 min per IP+email").
 * @param {import('knex').Knex} db
 * @param {string} name
 * @param {{ windowMs: number, limit: number, keyFn?: (req: import('express').Request) => string }} opts
 */
export function limiter(db, name, opts) {
  return rateLimit({
    windowMs: opts.windowMs,
    limit: opts.limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    store: new PgRateLimitStore(db, name),
    skip: (req) => Boolean(/** @type {any} */ (req.socket)?.[INTERNAL_SSR_SOCKET]),
    ...(opts.keyFn ? { keyGenerator: opts.keyFn } : {}),
    handler: (_req, _res, next) => next(new AppError('rate_limited', 'Too many attempts. Please wait and try again.')),
  });
}
