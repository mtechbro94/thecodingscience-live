import { redirect } from 'react-router';
import { ROLE_HOME } from '@tcs/shared';
import { api, hasCsrfToken } from '~/lib/api';

/**
 * @typedef {{ id: number, email: string, name: string, role: import('@tcs/shared').Role, locale: string }} SessionUser
 * @typedef {{ user: SessionUser | null, otpPending: boolean }} Me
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

export async function logout() {
  await ensureCsrf();
  await api('/auth/logout', { method: 'POST' });
}
