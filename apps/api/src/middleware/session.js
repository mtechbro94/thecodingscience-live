import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { env, isProd } from '../config/env.js';

const PgStore = connectPgSimple(session);

export const SESSION_COOKIE = 'tcs.sid';

/**
 * Server-side sessions in Postgres. httpOnly + SameSite=Lax; Secure in production.
 * @param {import('pg').Pool} pool
 */
export function sessionMiddleware(pool) {
  return session({
    name: SESSION_COOKIE,
    secret: env.SESSION_SECRET,
    store: new PgStore({ pool, tableName: 'sessions', createTableIfMissing: false, pruneSessionInterval: isProd ? 900 : false }),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      domain: env.COOKIE_DOMAIN,
      maxAge: 1000 * 60 * 60 * 24 * 14,
    },
  });
}
