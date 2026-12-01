import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

/** @type {import('socket.io-client').Socket | null} */
let socket = null;

/** Socket.IO origin: the API's origin when VITE_API_URL is absolute, else this site (Vite/edge proxies /socket.io). */
function origin() {
  const api = import.meta.env.VITE_API_URL;
  return api && /^https?:/.test(api) ? new URL(api).origin : undefined;
}

/**
 * One shared connection per tab, opened lazily in the browser. The session cookie authenticates it.
 * @returns {import('socket.io-client').Socket | null}
 */
export function getSocket() {
  if (typeof window === 'undefined') return null;
  if (!socket) socket = io(origin() ?? window.location.origin, { withCredentials: true, transports: ['websocket', 'polling'] });
  return socket;
}

/** Close after sign-out so the next sign-in handshakes with the new session. */
export function closeSocket() {
  socket?.close();
  socket = null;
}

/**
 * Run handler whenever the server emits one of the named events.
 * @param {string | string[]} names
 * @param {(payload: any, name: string) => void} handler
 */
export function useLiveEvent(names, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  const key = Array.isArray(names) ? names.join(',') : names;
  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const list = key.split(',');
    const fns = list.map((n) => /** @type {[string, (p: any) => void]} */ ([n, (p) => ref.current(p, n)]));
    for (const [n, fn] of fns) s.on(n, fn);
    return () => { for (const [n, fn] of fns) s.off(n, fn); };
  }, [key]);
}
