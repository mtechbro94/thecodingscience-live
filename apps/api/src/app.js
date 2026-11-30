import express, { Router } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { sessionMiddleware } from './middleware/session.js';
import { csrfProtection } from './middleware/csrf.js';
import { limiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { healthRoutes } from './modules/health/routes.js';
import { authRoutes } from './modules/auth/routes.js';
import { platformRoutes } from './modules/platform/routes.js';
import { loadUser } from './middleware/loadUser.js';
import { catalogRoutes } from './modules/catalog/routes.js';
import { blogRoutes } from './modules/blogs/routes.js';
import { careersRoutes } from './modules/careers/routes.js';
import { engagementRoutes } from './modules/engagement/routes.js';
import { searchRoutes } from './modules/search/routes.js';
import { meRoutes } from './modules/me/routes.js';
import { trainerRoutes } from './modules/trainer/routes.js';
import { adminRoutes } from './modules/admin/routes.js';
import { leadRoutes } from './modules/leads/routes.js';
import { checkoutRoutes, razorpayWebhook } from './modules/checkout/routes.js';
import { razorpayGateway } from './services/razorpay.js';
import { smtpMailer } from './services/mailer.js';
import { googleAuth } from './services/google.js';
import { storageFromEnv } from './services/storageFromEnv.js';
import { localStorageRoutes, uploadRoutes } from './modules/uploads/routes.js';

/**
 * @typedef {object} AppDeps
 * @property {import('knex').Knex} db
 * @property {import('pg').Pool} pool
 * @property {import('./services/mailer.js').Mailer} [mailer]
 * @property {import('./services/google.js').GoogleAuth} [google]
 * @property {import('./services/razorpay.js').RazorpayGateway} [razorpay]
 * @property {import('./services/storage.js').Storage} [storage]
 */

/**
 * Request pipeline (architecture §3):
 * helmet → cors → pino-http → json/cookie → session(pg) → csrf → rateLimit → router → validate → requireRole → controller → errorHandler
 * @param {AppDeps} deps
 */
export function createApp({ db, pool, mailer = smtpMailer(), google = googleAuth(), razorpay = razorpayGateway(), storage = storageFromEnv() }) {
  const app = express();
  if (env.TRUST_PROXY) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Local-disk uploads: signed PUT target, signed private GETs and public files. They mount ahead of
  // helmet/CORS so served images carry a cross-origin resource policy the web app can load.
  if (storage.driver === 'local') app.use(localStorageRoutes(/** @type {any} */ (storage)));

  // The API only serves JSON (+ robots/sitemap), so a locked-down CSP is fine here; the web app sets its own.
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } } }));
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/healthz' } }));

  // Webhooks need the raw body for signature checks, so they mount before the JSON parser.
  // They skip sessions and CSRF; the provider signature is the authentication.
  app.post('/api/v1/webhooks/razorpay', ...razorpayWebhook({ db, razorpay, mailer }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use(platformRoutes({ db }));
  app.use(healthRoutes(db));

  const api = Router();
  api.use(sessionMiddleware(pool));
  api.use(loadUser(db));
  api.use(csrfProtection({ skip: (req) => req.path.startsWith('/webhooks/') }));
  api.use(limiter(db, 'api', { windowMs: 60_000, limit: 300 }));
  api.use('/auth', authRoutes({ db, mailer, google }));
  api.use(catalogRoutes({ db }));
  api.use(blogRoutes({ db }));
  api.use(careersRoutes({ db, mailer }));
  api.use(engagementRoutes({ db, mailer }));
  api.use(searchRoutes({ db }));
  api.use(checkoutRoutes({ db, razorpay, mailer }));
  api.use(meRoutes({ db }));
  api.use(trainerRoutes({ db }));
  api.use(adminRoutes({ db, razorpay, mailer }));
  api.use(leadRoutes({ db }));
  api.use(uploadRoutes({ db, storage }));
  app.use('/api/v1', api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
