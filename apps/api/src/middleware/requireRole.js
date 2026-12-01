import { AppError } from './errors.js';

/** @param {import('express').Request} req  @param {import('express').Response} _res  @param {import('express').NextFunction} next */
export function requireAuth(req, _res, next) {
  if (!req.session?.userId || !req.session.role) return next(new AppError('unauthenticated', 'Please sign in'));
  next();
}

/**
 * RBAC guard. Resource-level checks (owns course, is enrolled) live in each module's service.
 * @param {...import('@tcs/shared').Role} roles
 * @returns {import('express').RequestHandler}
 */
export function requireRole(...roles) {
  return (req, _res, next) => {
    const role = req.session?.role;
    if (!req.session?.userId || !role) return next(new AppError('unauthenticated', 'Please sign in'));
    if (!roles.includes(role)) return next(new AppError('forbidden', 'You do not have access to this'));
    next();
  };
}
