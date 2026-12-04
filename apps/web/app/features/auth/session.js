import { redirect } from 'react-router';
import { ROLE_HOME } from '@tcs/shared';
import { api, clearCsrfToken, hasCsrfToken } from '~/lib/api';

/**
 * @typedef {{ id: number, email: string, name: string, role: import('@tcs/shared').Role, locale: string }} SessionUser
 * @typedef {{ user: SessionUser | null, otpPending: boolean, googleConfigured?: boolean }} Me
 */

/** GET /auth/me (also primes the CSRF token). @returns {Promise<Me>} */
export async function fetchMe() {
  const res = await api('/auth/me');
  return res.data;
}

/** Make sure a CSRF token is loaded before a form posts. */
export async function ensureCsrf() {
  if (!hasCsrfToken()) await fetchMe();
}

/** @type {Record<import('@tcs/shared').Role, string>} */
export const LOGIN_PATH = { student: '/login', trainer: '/login/trainer', admin: '/login/admin' };

/**
 * Keep post-login redirects same-site and role-appropriate.
 * @param {string | null} next
 * @param {import('@tcs/shared').Role} role
 */
export function safeNextForRole(next, role) {
  if (!next || !/^\/(?!\/)[^\s\\]*$/.test(next)) return ROLE_HOME[role];
  if (next.startsWith('/admin') && role !== 'admin') return ROLE_HOME[role];
  if (next.startsWith('/trainer') && role !== 'trainer') return ROLE_HOME[role];
  if ((next.startsWith('/dashboard') || next.startsWith('/checkout')) && role !== 'student') return ROLE_HOME[role];
  return next;
}

/**
 * Client-side guard for dashboard layouts. The API enforces access regardless; this only
 * decides where to send the browser.
 * @param {import('@tcs/shared').Role} role
 * @param {Request} request
 */
export async function requireRole(role, request) {
  const { user } = await fetchMe();
  const url = new URL(request.url);
  if (!user) throw redirect(`${LOGIN_PATH[role]}?next=${encodeURIComponent(url.pathname + url.search)}`);
  if (user.role !== role) throw redirect(ROLE_HOME[user.role]);
  return user;
}

/**
 * Redirect already signed-in visitors away from login pages to their role home (or safe ?next).
 * @param {Request} request
 */
export async function redirectIfSignedIn(request) {
  const me = await fetchMe().catch(() => ({ user: null, otpPending: false, googleConfigured: false }));
  if (me.user) {
    const next = new URL(request.url).searchParams.get('next');
    throw redirect(safeNextForRole(next, me.user.role));
  }
  return { googleConfigured: me.googleConfigured ?? false };
}

export async function logout() {
  try {
    await ensureCsrf();
    await api('/auth/logout', { method: 'POST' });
  } finally {
    clearCsrfToken();
  }
}
