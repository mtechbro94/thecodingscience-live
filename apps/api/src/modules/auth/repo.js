/** All SQL for the auth module. */

const PUBLIC_USER = ['id', 'email', 'name', 'phone', 'role', 'status', 'locale', 'avatar_media_id', 'password_hash'];

/** @param {import('knex').Knex} db */
export function authRepo(db) {
  return {
    /** @param {string} email */
    findByEmail: (email) => db('users').whereRaw('email = ?', [email]).first(PUBLIC_USER),
    /** @param {string} sub */
    findByGoogleSub: (sub) => db('users').where({ google_sub: sub }).first(PUBLIC_USER),
    /** @param {number} id */
    findById: (id) => db('users').where({ id }).first(PUBLIC_USER),

    /** @param {number} userId */
    trainerProfile: (userId) => db('trainer_profiles').where({ user_id: userId }).first(),

    /** @param {{ email: string, name: string, googleSub: string }} u */
    async createStudent(u) {
      const [row] = await db('users').insert({ email: u.email, name: u.name, google_sub: u.googleSub, role: 'student' }).returning(PUBLIC_USER);
      return row;
    },
    /** @param {number} id  @param {string} sub */
    linkGoogle: (id, sub) => db('users').where({ id }).update({ google_sub: sub }),
    /** @param {number} id  @param {string} hash */
    setPassword: (id, hash) => db('users').where({ id }).update({ password_hash: hash }),
    /** @param {number} id */
    touchLogin: (id) => db('users').where({ id }).update({ last_login_at: db.fn.now() }),

    /** Invalidate open codes, then store a new one. @param {{ userId: number, email: string, codeHash: string, ttlMin: number }} o */
    async createOtp(o) {
      await db('otp_codes').where({ user_id: o.userId, purpose: 'trainer_login' }).whereNull('used_at').update({ used_at: db.fn.now() });
      await db('otp_codes').insert({
        user_id: o.userId, email: o.email, code_hash: o.codeHash, purpose: 'trainer_login',
        expires_at: db.raw(`now() + (? * interval '1 minute')`, [o.ttlMin]),
      });
    },
    /** Count OTPs issued in the last hour (only called after password verification). @param {number} userId */
    async recentOtpCount(userId) {
      const row = await db('otp_codes').where({ user_id: userId, purpose: 'trainer_login' })
        .where('created_at', '>', db.raw("now() - interval '1 hour'")).count({ n: '*' }).first();
      return Number(row?.n ?? 0);
    },
    /** @param {number} userId @param {{ forUpdate?: boolean }} [opts] */
    activeOtp: (userId, opts = {}) =>
      db('otp_codes').where({ user_id: userId, purpose: 'trainer_login' }).whereNull('used_at').orderBy('id', 'desc')
        .modify((q) => { if (opts.forUpdate) q.forUpdate(); })
        .first('id', 'code_hash', 'attempts', db.raw('expires_at < now() AS expired')),
    /** @param {number} id */
    bumpOtpAttempts: (id) => db('otp_codes').where({ id }).increment('attempts', 1).returning('attempts'),
    /** @param {number} id */
    useOtp: (id) => db('otp_codes').where({ id }).update({ used_at: db.fn.now() }),

    /** @param {number} userId  @param {string} tokenHash */
    async createReset(userId, tokenHash) {
      await db('password_resets').where({ user_id: userId }).whereNull('used_at').update({ used_at: db.fn.now() });
      await db('password_resets').insert({ user_id: userId, token_hash: tokenHash, expires_at: db.raw(`now() + interval '1 hour'`) });
    },
    /** Atomically claim a reset token so concurrent calls cannot consume it twice. @param {string} tokenHash */
    consumeReset: async (tokenHash) => {
      const [row] = await db('password_resets').where({ token_hash: tokenHash }).whereNull('used_at').where('expires_at', '>', db.fn.now())
        .update({ used_at: db.fn.now() }).returning('*');
      return row ?? null;
    },
  };
}
