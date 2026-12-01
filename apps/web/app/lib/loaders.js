import { api, ApiRequestError } from './api.js';

/** Fetch for route loaders: API 404s become route 404s, so the error boundary shows "not found". @param {string} path */
export async function load(path) {
  try {
    return await api(path);
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) throw new Response('Not found', { status: 404 });
    throw err;
  }
}

/** Like load(), but a failing section returns a fallback instead of failing the page. @template T @param {string} path @param {T} fallback */
export async function loadOr(path, fallback) {
  try {
    return await api(path);
  } catch {
    return fallback;
  }
}
