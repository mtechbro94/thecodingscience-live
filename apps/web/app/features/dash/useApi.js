import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '~/lib/api';
import { ensureCsrf } from '~/features/auth/session';

/**
 * Client-side GET with reload, for dashboard screens (they render in the browser only).
 * Pass null to skip fetching.
 * @template T
 * @param {string | null} path
 * @returns {{ data: T | undefined, meta: any, error: Error | null, loading: boolean, reload: () => Promise<void> }}
 */
export function useApi(path) {
  const [state, setState] = useState(/** @type {{ data: any, meta: any, error: Error | null, loading: boolean }} */ ({ data: undefined, meta: undefined, error: null, loading: !!path }));
  const seq = useRef(0);

  const reload = useCallback(async () => {
    if (!path) return;
    const mine = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await api(path);
      if (mine === seq.current) setState({ data: res?.data, meta: res?.meta, error: null, loading: false });
    } catch (err) {
      if (mine === seq.current) setState((s) => ({ ...s, error: /** @type {Error} */ (err), loading: false }));
    }
  }, [path]);

  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}

/**
 * State-changing call with the CSRF token loaded first.
 * @param {string} path @param {'POST' | 'PATCH' | 'PUT' | 'DELETE'} method @param {unknown} [body]
 */
export async function mutate(path, method, body) {
  await ensureCsrf();
  return api(path, { method, body });
}

/** Build a query string, dropping empty values. @param {Record<string, unknown>} params */
export function qs(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
}
