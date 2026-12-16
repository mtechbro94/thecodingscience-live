/**
 * Single-process production server for hosts that run one Node app and no reverse proxy (Hostinger
 * Business). It does what deploy/Caddyfile does across containers: API paths go to the API, built
 * assets are served from disk, legacy /assets/* images still resolve, everything else is rendered by
 * the React Router SSR build. The mail queue runs in-process; Postgres is external (DATABASE_URL).
 *
 * Build first (`pnpm build:hostinger`), then run `node apps/api/src/hostinger.js`.
 */
import './hostingerEnv.js';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import { env } from './config/env.js';
import { db } from './db/knex.js';
import { adminFromEnv, ensureAdmin } from './db/createAdmin.js';
import { seedContent } from './db/seedContent.js';
import { logger } from './lib/logger.js';
import { startServer } from './runtime.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const webRoot = path.join(repo, 'apps/web');
const port = Number(process.env.PORT) || env.API_PORT;

// Requests the API serves; matches the @api matcher in deploy/Caddyfile (Socket.IO intercepts its own path).
const API_PATH = /^\/(?:api|media)\/|^\/(?:healthz|sitemap\.xml|robots\.txt)$/;

if (process.env.MIGRATE_ON_START !== 'false') {
  const [batch, files] = await db.migrate.latest();
  logger.info(files.length ? `Migrated batch ${batch}: ${files.join(', ')}` : 'Database schema is up to date');
}
// Programmes, courses, team and site defaults: always when asked, and on its own while the database has none.
if (process.env.SEED_CONTENT_ON_START === 'true' || !(await db('career_tracks').first('id'))) {
  logger.info(`Seeded content: ${(await seedContent(db)).join(', ')}`);
}
// First admin, from ADMIN_EMAIL + ADMIN_PASSWORD (or the dev seed's SEED_ADMIN_* names). Never changes an
// existing account, and a rejected value is logged rather than stopping the site from starting.
const admin = adminFromEnv();
admin.email ??= process.env.SEED_ADMIN_EMAIL;
admin.password ??= process.env.SEED_ADMIN_PASSWORD;
if (admin.email && admin.password) {
  try {
    const result = await ensureAdmin(db, admin);
    logger.info(result === 'created' ? `Created admin ${admin.email}` : 'Admin account already exists; left unchanged');
  } catch (e) {
    logger.warn(`Admin not created: ${e instanceof Error ? e.message : e}`);
  }
}

// SSR loaders call the API over HTTP. Under Hostinger, LiteSpeed's lsnode.js replaces
// http.Server.prototype.listen: the public server is bound to LiteSpeed's socket and any second listen()
// is ignored, so there is no TCP port to call. Loaders get their own API listener on a random loopback
// port instead, bound through net.Server's listen, which lsnode leaves alone. It is never exposed publicly.
/** @type {import('node:http').RequestListener | undefined} */
let apiListener;
const internal = createServer((req, res) => {
  if (apiListener) return apiListener(req, res);
  res.statusCode = 503;
  res.end();
});
await new Promise((resolve, reject) => {
  internal.once('error', reject);
  net.Server.prototype.listen.call(internal, 0, '127.0.0.1', resolve);
});
// The API's config already read the public API_ORIGIN; SSR loaders read it again at import time.
// lsnode also replaces http.Server.prototype.address, so read the real one from net.Server.
process.env.API_ORIGIN = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (net.Server.prototype.address.call(internal)).port}`;
const webRequire = createRequire(path.join(webRoot, 'package.json'));
const { createRequestListener } = await import(pathToFileURL(webRequire.resolve('@react-router/node')).href);
const build = await import(pathToFileURL(path.join(webRoot, 'build/server/index.js')).href);
const renderPage = createRequestListener({ build, mode: 'production' });

await startServer({
  port,
  wrap(api) {
    apiListener = api;
    const app = express();
    app.disable('x-powered-by');
    if (env.TRUST_PROXY) app.set('trust proxy', 1);
    // Same response headers deploy/Caddyfile adds.
    app.use((_req, res, next) => {
      res.set({
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      });
      next();
    });
    app.use((req, res, next) => (API_PATH.test(req.path) ? api(req, res, next) : next()));
    // Vite's hashed bundles never change, so they cache for a year; other public files for an hour.
    app.use(express.static(path.join(webRoot, 'build/client'), {
      index: false,
      setHeaders: (res, file) => res.set('Cache-Control', file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'),
    }));
    app.use('/assets', express.static(path.join(repo, 'legacy/images'), { index: false, maxAge: '7d' }));
    app.use(renderPage);
    return app;
  },
});
