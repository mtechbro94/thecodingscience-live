import { ROLE_HOME } from '@tcs/shared';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errors.js';
import { burnTime, hashPassword, needsRehash, verifyPassword } from '../../lib/passwords.js';
import { hashToken, otpCode, randomToken, tokenMatches } from '../../lib/tokens.js';
import { audit } from '../../lib/audit.js';
import { destroyUserSessions } from '../../lib/session.js';
import { otpEmail, resetEmail } from '../../emails/index.js';
import { authRepo } from './repo.js';

export const OTP_TTL_MIN = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const ADMIN_IDLE_MS = 2 * 60 * 60 * 1000;

const INVALID = () => new AppError('unauthenticated', 'Invalid email or password');

/**
 * Business rules for the three login flows.
 * @param {{ db: import('knex').Knex, mailer: import('../../services/mailer.js').Mailer }} deps
 */
export function authService({ db, mailer }) {
  const repo = authRepo(db);

  /** Shared password step for trainers and admins. @param {string} email @param {string} password @param {'trainer'|'admin'} role */
  async function checkPassword(email, password, role) {
    const user = await repo.findByEmail(email);
    if (!user || user.role !== role || !user.password_hash) {
      await burnTime();
      throw INVALID();
    }
    if (!(await verifyPassword(password, user.password_hash))) throw INVALID();
    if (user.status !== 'active') throw new AppError('forbidden', 'This account has been deactivated. Please contact support.');
    if (needsRehash(user.password_hash)) await repo.setPassword(user.id, await hashPassword(password));
    return user;
  }

  return {
    /** @param {string} email @param {string} password @param {string} [ip] */
    async adminLogin(email, password, ip) {
      const user = await checkPassword(email, password, 'admin');
      await repo.touchLogin(user.id);
      await audit(db, { actorId: user.id, action: 'auth.login', entity: 'users', entityId: user.id, diff: { role: 'admin', ip } });
      return user;
    },

    /** Password step: sends the OTP and returns the user id to park in the session. @param {string} email @param {string} password */
    async trainerPasswordStep(email, password) {
      const user = await checkPassword(email, password, 'trainer');
      const profile = await repo.trainerProfile(user.id);
      if (!profile?.is_approved) throw new AppError('forbidden', 'Your trainer account is awaiting approval.');
      const recentSends = await repo.recentOtpCount(user.id);
      if (recentSends >= 3) throw new AppError('rate_limited', 'Too many login codes sent. Please wait and try again.');
      const code = otpCode();
      await repo.createOtp({ userId: user.id, email: user.email, codeHash: hashToken(code), ttlMin: OTP_TTL_MIN });
      await mailer.send({ to: user.email, ...otpEmail({ name: user.name, code, locale: user.locale }) });
      return user;
    },

    /** @param {number} userId @param {string} code @param {string} [ip] */
    async trainerVerifyOtp(userId, code, ip) {
      const outcome = await db.transaction(async (trx) => {
        const r = authRepo(trx);
        const otp = await r.activeOtp(userId, { forUpdate: true });
        if (!otp) return { error: new AppError('unauthenticated', 'That code is no longer valid. Please sign in again.') };
        if (otp.expired) {
          await r.useOtp(otp.id);
          return { error: new AppError('unauthenticated', 'That code has expired. Please sign in again.') };
        }
        if (!tokenMatches(code, otp.code_hash)) {
          const [{ attempts }] = await r.bumpOtpAttempts(otp.id);
          if (attempts >= OTP_MAX_ATTEMPTS) {
            await r.useOtp(otp.id);
            return { error: new AppError('unauthenticated', 'Too many wrong codes. Please sign in again.') };
          }
          return { error: new AppError('validation_failed', 'That code is incorrect', { code: ['That code is incorrect'] }) };
        }
        await r.useOtp(otp.id);
        const found = await r.findById(userId);
        if (!found || found.status !== 'active' || found.role !== 'trainer') throw INVALID();
        await r.touchLogin(found.id);
        await audit(trx, { actorId: found.id, action: 'auth.login', entity: 'users', entityId: found.id, diff: { role: 'trainer', ip } });
        return { user: found };
      });
      if (outcome.error) throw outcome.error;
      return outcome.user;
    },

    /**
     * Find or create the student for a Google profile. Legacy users are linked by email.
     * @param {import('../../services/google.js').GoogleProfile} profile
     */
    async googleStudent(profile) {
      if (!profile.emailVerified) throw new AppError('forbidden', 'Your Google email address is not verified.');
      let user = await repo.findByGoogleSub(profile.sub);
      if (!user) {
        const byEmail = await repo.findByEmail(profile.email);
        if (byEmail) {
          // Trainers and admins have their own sign-in; don't let Google turn them into a student session.
          if (byEmail.role !== 'student') throw new AppError('forbidden', `This email belongs to a ${byEmail.role} account. Please use the ${byEmail.role} sign-in.`);
          await repo.linkGoogle(byEmail.id, profile.sub);
          user = byEmail;
        } else {
          user = await repo.createStudent({ email: profile.email, name: profile.name, googleSub: profile.sub });
        }
      }
      if (user.role !== 'student') throw new AppError('forbidden', 'Please use the sign-in page for your role.');
      if (user.status !== 'active') throw new AppError('forbidden', 'This account has been deactivated. Please contact support.');
      await repo.touchLogin(user.id);
      return user;
    },

    /** Always succeeds outwardly so it can't be used to discover accounts. @param {string} email */
    async forgotPassword(email) {
      const user = await repo.findByEmail(email);
      // Students sign in with Google only, so only password accounts get reset links.
      if (!user || user.role === 'student' || user.status !== 'active') return;
      const token = randomToken();
      await repo.createReset(user.id, hashToken(token));
      const link = `${env.WEB_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
      await mailer.send({ to: user.email, ...resetEmail({ name: user.name, link, locale: user.locale }) });
    },

    /** @param {string} token @param {string} password */
    async resetPassword(token, password) {
      const passwordHash = await hashPassword(password);
      const userId = await db.transaction(async (trx) => {
        const r = authRepo(trx);
        const reset = await r.consumeReset(hashToken(token));
        if (!reset) throw new AppError('bad_request', 'This reset link is invalid or has expired.');
        await r.setPassword(reset.user_id, passwordHash);
        await destroyUserSessions(trx, reset.user_id);
        await audit(trx, { actorId: reset.user_id, action: 'auth.password_reset', entity: 'users', entityId: reset.user_id });
        return reset.user_id;
      });
      return userId;
    },

    /** @param {number} id */
    me: (id) => repo.findById(id),
  };
}

/** Only allow same-site relative redirects after login. @param {unknown} next @param {import('@tcs/shared').Role} role */
export function safeNext(next, role) {
  if (typeof next === 'string' && /^\/(?!\/)[^\s\\]*$/.test(next)) return next;
  return ROLE_HOME[role];
}

/** Strip secrets before sending a user to the client. @param {any} u */
export function publicUser(u) {
  if (!u) return null;
  const { password_hash: _p, avatar_media_id: avatarMediaId, ...rest } = u;
  return { ...rest, avatarMediaId };
}
