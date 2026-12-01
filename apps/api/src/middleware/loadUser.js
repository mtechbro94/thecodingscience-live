import { resetSession } from '../lib/session.js';

/**
 * Re-check the signed-in user on every request so deactivation or a role change takes effect
 * immediately (the reason the architecture uses server sessions instead of JWTs).
 * The user row is put on res.locals.user.
 * @param {import('knex').Knex} db
 * @returns {import('express').RequestHandler}
 */
export function loadUser(db) {
  return async (req, res, next) => {
    try {
      const id = req.session?.userId;
      if (!id) return next();
      const user = await db('users').where({ id }).first('id', 'email', 'name', 'role', 'status', 'locale', 'avatar_media_id');
      if (!user || user.status !== 'active' || user.role !== req.session.role) {
        await resetSession(req);
        return next();
      }
      res.locals.user = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}
