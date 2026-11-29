/**
 * Thin fetch wrapper for /api/v1. Sends the session cookie, attaches the CSRF token to
 * state-changing calls, and throws ApiRequestError with the API's { error } body.
 */
const BASE = typeof window === 'undefined' ? `${process.env.API_ORIGIN ?? 'http://localhost:4000'}/api/v1` : '/api/v1';

let csrfToken = '';
/** @param {string} token */
export function setCsrfToken(token) {
  csrfToken = token;
}

export class ApiRequestError extends Error {
  /** @param {number} status  @param {import('@tcs/shared').ApiError['error']} error */
  constructor(status, error) {
    super(error.message);
    this.status = status;
    this.code = error.code;
    this.fields = error.fields;
  }
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: unknown, headers?: Record<string, string>, signal?: AbortSignal }} [opts]
 */
export async function api(path, opts = {}) {
  const method = opts.method ?? (opts.body ? 'POST' : 'GET');
  /** @type {Record<string, string>} */
  const headers = { Accept: 'application/json', ...opts.headers };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  const res = await fetch(BASE + path, {
    method,
    headers,
    credentials: 'include',
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, json?.error ?? { code: 'internal', message: res.statusText });
  return json;
}
