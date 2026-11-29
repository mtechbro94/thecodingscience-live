import { Router } from 'express';
import { ensureCsrfToken } from '../../middleware/csrf.js';
import { SESSION_COOKIE } from '../../middleware/session.js';

/**
 * Session basics. The login flows (Google, trainer OTP, admin) arrive in the auth phase;
 * /me and /logout exist now so the web shell and CSRF handshake can be built against them.
 */
export function authRoutes() {
  const r = Router();

  r.get('/me', (req, res) => {
    const csrfToken = ensureCsrfToken(req);
    const user = req.session.userId ? { id: req.session.userId, role: req.session.role } : null;
    res.json({ data: { user, csrfToken } });
  });

  r.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie(SESSION_COOKIE);
      res.status(204).end();
    });
  });

  return r;
}
