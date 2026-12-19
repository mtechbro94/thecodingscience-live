/**
 * Thin fetch wrapper for /api/v1. Sends the session cookie, attaches the CSRF token to
 * state-changing calls, and throws ApiRequestError with the API's { error } body.
 */
const BROWSER_BASE = import.meta.env.VITE_API_URL ?? '/api/v1';
const BASE = typeof window === 'undefined' ? `${process.env.API_ORIGIN ?? 'http://localhost:4000'}/api/v1` : BROWSER_BASE;

/** Absolute URL for full-page navigations to the API (e.g. starting Google sign-in). @param {string} path */
export const apiUrl = (path) => BROWSER_BASE + path;

let csrfToken = '';
/** @param {string | undefined} token */
export function setCsrfToken(token) {
  if (token) csrfToken = token;
}
export function clearCsrfToken() {
  csrfToken = '';
}
export const hasCsrfToken = () => !!csrfToken;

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
 * @param {{ method?: string, body?: unknown, headers?: Record<string, string>, signal?: AbortSignal, _retried?: boolean }} [opts]
 */
export async function api(path, opts = {}) {
  const method = opts.method ?? (opts.body ? 'POST' : 'GET');
  /** @type {Record<string, string>} */
  const headers = { Accept: 'application/json', ...opts.headers };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  const internalFetch = typeof window === 'undefined'
    ? /** @type {typeof fetch | undefined} */ (/** @type {any} */ (globalThis).__tcsInternalApi)
    : undefined;
  const res = await (internalFetch ?? fetch)(BASE + path, {
    method,
    headers,
    credentials: 'include',
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const err = json?.error ?? { code: 'internal', message: res.statusText };
    // Recover once when a session rotated or expired in another tab and the CSRF token went stale.
    if (res.status === 403 && err.code === 'csrf_invalid' && method !== 'GET' && !opts._retried && path !== '/auth/me') {
      clearCsrfToken();
      await api('/auth/me', { signal: opts.signal }).catch(() => null);
      if (csrfToken) return api(path, { ...opts, _retried: true });
    }
    throw new ApiRequestError(res.status, err);
  }
  // Login responses rotate the session, and with it the CSRF token.
  setCsrfToken(json?.data?.csrfToken);
  return json;
}
