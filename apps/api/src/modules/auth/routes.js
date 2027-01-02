import { Router } from 'express';
import { z } from 'zod';
import { forgotPasswordSchema, otpVerifySchema, passwordLoginSchema, resetPasswordSchema } from '@tcs/shared';
import { env, isProd } from '../../config/env.js';
import { ensureCsrfToken } from '../../middleware/csrf.js';
import { SESSION_COOKIE } from '../../middleware/session.js';
import { validate } from '../../middleware/validate.js';
import { clientKey, limiter } from '../../middleware/rateLimit.js';
import { AppError } from '../../middleware/errors.js';
import { startSession } from '../../lib/session.js';
import { ADMIN_IDLE_MS, authService, publicUser, safeNext } from './service.js';

const FIFTEEN_MIN = 15 * 60_000;
const HOUR = 60 * 60_000;

/** @param {import('express').Request} req */
const ipEmail = (req) => `${clientKey(req)}|${String(req.body?.email ?? '').trim().toLowerCase()}`;

/**
 * Auth endpoints (architecture §6 "Auth", §8).
 * @param {{ db: import('knex').Knex, mailer: import('../../services/mailer.js').Mailer, google: import('../../services/google.js').GoogleAuth }} deps
 */
export function authRoutes({ db, mailer, google }) {
  const r = Router();
  const svc = authService({ db, mailer });
  const callbackUrl = `${env.API_ORIGIN}/api/v1/auth/google/callback`;
  const loginLimit = limiter(db, 'login', { windowMs: FIFTEEN_MIN, limit: 5, keyFn: ipEmail });
  const loginIpLimit = limiter(db, 'login-ip', { windowMs: FIFTEEN_MIN, limit: 20 });
  const forgotIpLimit = limiter(db, 'reset-ip', { windowMs: HOUR, limit: 10 });

  r.get('/me', async (req, res, next) => {
    try {
      const csrfToken = ensureCsrfToken(req);
      const user = res.locals.user ? publicUser(await svc.me(res.locals.user.id)) : null;
      res.json({ data: { user, csrfToken, otpPending: !!req.session.pendingOtpUserId, googleConfigured: google.configured() } });
    } catch (err) {
      next(err);
    }
  });

  r.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie(SESSION_COOKIE, { path: '/', domain: env.COOKIE_DOMAIN, httpOnly: true, sameSite: 'lax', secure: isProd });
      res.status(204).end();
    });
  });

  // ---- Admin: email + password ----
  r.post('/admin/login', validate('body', passwordLoginSchema), loginIpLimit, loginLimit, async (req, res, next) => {
    try {
      const user = await svc.adminLogin(res.locals.body.email, res.locals.body.password, req.ip);
      await startSession(req, { userId: user.id, role: 'admin' }, { maxAgeMs: ADMIN_IDLE_MS });
      res.json({ data: { user: publicUser(user), csrfToken: req.session.csrfToken, redirectTo: '/admin' } });
    } catch (err) {
      next(err);
    }
  });

  // ---- Trainer: email + password → emailed OTP ----
  r.post(
    '/trainer/login',
    validate('body', passwordLoginSchema),
    loginIpLimit,
    loginLimit,
    async (req, res, next) => {
      try {
        const user = await svc.trainerPasswordStep(res.locals.body.email, res.locals.body.password);
        // Pending state only: no role, so no access, until the code is verified.
        await startSession(req, { pendingOtpUserId: user.id });
        res.json({ data: { otpSent: true, csrfToken: req.session.csrfToken } });
      } catch (err) {
        next(err);
      }
    },
  );

  const otpVerifyLimit = limiter(db, 'otp-verify', {
    windowMs: FIFTEEN_MIN,
    limit: 10,
    keyFn: (req) => `${clientKey(req)}|${req.session?.pendingOtpUserId ?? ''}`,
  });

  r.post('/trainer/verify-otp', otpVerifyLimit, validate('body', otpVerifySchema), async (req, res, next) => {
    try {
      const pending = req.session.pendingOtpUserId;
      if (!pending) throw new AppError('unauthenticated', 'Please sign in with your email and password first.');
      try {
        const user = await svc.trainerVerifyOtp(pending, res.locals.body.code, req.ip);
        await startSession(req, { userId: user.id, role: 'trainer' });
        res.json({ data: { user: publicUser(user), csrfToken: req.session.csrfToken, redirectTo: '/trainer' } });
      } catch (err) {
        // Codes that are spent (expired / too many attempts) end the pending state.
        if (err instanceof AppError && err.code === 'unauthenticated') delete req.session.pendingOtpUserId;
        throw err;
      }
    } catch (err) {
      next(err);
    }
  });

  // ---- Student: Google OAuth (state + PKCE) ----
  r.get('/google', validate('query', z.object({ next: z.string().max(500).optional() })), (req, res, next) => {
    if (!google.configured()) {
      return res.redirect(`${env.WEB_ORIGIN}/login?error=${encodeURIComponent('Google sign-in is not configured yet.')}`);
    }
    const { url, state, codeVerifier } = google.authorizationUrl(callbackUrl);
    req.session.oauth = { state, codeVerifier, next: res.locals.query.next };
    req.session.save((err) => (err ? next(err) : res.redirect(url)));
  });

  r.get('/google/callback', async (req, res) => {
    const fail = (/** @type {string} */ msg) => res.redirect(`${env.WEB_ORIGIN}/login?error=${encodeURIComponent(msg)}`);
    const oauth = req.session.oauth;
    delete req.session.oauth;
    const { code, state, error } = /** @type {Record<string, string | undefined>} */ (req.query);
    if (error) return fail('Google sign-in was cancelled.');
    if (!oauth || !code || state !== oauth.state) return fail('Your sign-in request expired. Please try again.');
    try {
      const profile = await google.exchangeCode(code, oauth.codeVerifier, callbackUrl);
      const user = await svc.googleStudent(profile);
      await startSession(req, { userId: user.id, role: 'student' });
      res.redirect(env.WEB_ORIGIN + safeNext(oauth.next, 'student'));
    } catch (err) {
      if (err instanceof AppError) return fail(err.message);
      req.log.error({ err }, 'Google OAuth callback failed');
      fail('Something went wrong signing in with Google. Please try again.');
    }
  });

  // ---- Password reset (trainers, admins) ----
  r.post(
    '/forgot-password',
    forgotIpLimit,
    limiter(db, 'reset', { windowMs: HOUR, limit: 3, keyFn: ipEmail }),
    validate('body', forgotPasswordSchema),
    async (req, res, next) => {
      try {
        await svc.forgotPassword(res.locals.body.email);
        res.json({ data: { message: 'If an account exists for that email, a reset link is on its way.' } });
      } catch (err) {
        next(err);
      }
    },
  );

  r.post('/reset-password', limiter(db, 'reset-token', { windowMs: HOUR, limit: 10 }), validate('body', resetPasswordSchema), async (req, res, next) => {
    try {
      await svc.resetPassword(res.locals.body.token, res.locals.body.password);
      res.json({ data: { message: 'Your password has been updated. Please sign in.' } });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
