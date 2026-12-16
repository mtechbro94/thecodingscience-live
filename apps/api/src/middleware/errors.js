import { ZodError } from 'zod';
import { logger } from '../lib/logger.js';

/** @typedef {import('@tcs/shared').ErrorCode} ErrorCode */

/** @type {Record<ErrorCode, number>} */
const STATUS = {
  bad_request: 400, validation_failed: 422, unauthenticated: 401, forbidden: 403, not_found: 404,
  conflict: 409, rate_limited: 429, csrf_invalid: 403, internal: 500,
};

export class AppError extends Error {
  /**
   * @param {ErrorCode} code
   * @param {string} message
   * @param {Record<string, string[]>} [fields]
   */
  constructor(code, message, fields) {
    super(message);
    this.code = code;
    this.fields = fields;
  }
  get status() { return STATUS[this.code]; }
}

export const notFound = (what = 'Resource') => new AppError('not_found', `${what} not found`);

/** @param {ZodError} err */
export function zodFields(err) {
  /** @type {Record<string, string[]>} */
  const fields = {};
  for (const issue of err.issues) {
    const key = issue.path.join('.') || '_';
    (fields[key] ??= []).push(issue.message);
  }
  return fields;
}

/** @param {import('express').Request} req  @param {import('express').Response} _res  @param {import('express').NextFunction} next */
export function notFoundHandler(req, _res, next) {
  next(new AppError('not_found', `No route for ${req.method} ${req.path}`));
}

/**
 * Every error leaves the API as { error: { code, message, fields? } }.
 * @param {any} err @param {import('express').Request} req @param {import('express').Response} res @param {import('express').NextFunction} _next
 */
export function errorHandler(err, req, res, _next) {
  let status;
  let body;
  if (err instanceof AppError) {
    status = err.status;
    body = { error: { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) } };
  } else if (err instanceof ZodError) {
    status = 422;
    body = { error: { code: 'validation_failed', message: 'Some fields are invalid', fields: zodFields(err) } };
  } else if (err?.code === '23505') {
    // Postgres unique violations that a service didn't pre-check.
    status = 409;
    const column = /\((\w+)\)=/.exec(err.detail ?? '')?.[1];
    const message = `That ${column ?? 'value'} is already taken`;
    body = { error: { code: 'conflict', message, ...(column ? { fields: { [snakeToCamel(column)]: [message] } } : {}) } };
  } else if (err?.code === '23503') {
    // Postgres foreign-key violations: differentiate missing target (422) from active references (409).
    const missingRef = /is not present in table/i.test(err.detail ?? '');
    status = missingRef ? 422 : 409;
    const code = missingRef ? 'validation_failed' : 'conflict';
    const message = missingRef ? 'Referenced record does not exist' : 'This record is still in use elsewhere';
    body = { error: { code, message } };
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    body = { error: { code: 'bad_request', message: 'Malformed JSON body' } };
  } else {
    status = 500;
    (req.log ?? logger).error({ err }, 'Unhandled error');
    body = { error: { code: 'internal', message: 'Something went wrong' } };
  }
  res.status(status).json(body);
}

/** @param {string} s */
const snakeToCamel = (s) => s.replace(/_([a-z])/g, (_m, c) => c.toUpperCase());
