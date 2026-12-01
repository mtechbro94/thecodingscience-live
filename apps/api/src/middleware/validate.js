import { AppError, zodFields } from './errors.js';

/**
 * Validate one request part with a zod schema. The parsed (coerced, defaulted) value is stored on
 * res.locals[part] because Express 5 makes req.query a read-only getter.
 * @param {'body' | 'query' | 'params'} part
 * @param {import('zod').ZodType} schema
 * @returns {import('express').RequestHandler}
 */
export function validate(part, schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      return next(new AppError('validation_failed', 'Some fields are invalid', zodFields(result.error)));
    }
    res.locals[part] = result.data;
    next();
  };
}
