import { createServer, request } from 'node:http';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

/** SSR loaders call this origin; requests to it never leave the process's Unix socket. */
export const SSR_ORIGIN = 'http://ssr.internal';

/**
 * An API listener for server-side rendering, for hosts where the app can't call itself over TCP.
 *
 * Hostinger runs Node through LiteSpeed's lsnode.js, which replaces http.Server.prototype.listen (the
 * public server goes on LiteSpeed's socket, later listen() calls are ignored) and address(), and its
 * sandbox refuses even loopback TCP connections. So the listener binds a Unix socket through net.Server,
 * which lsnode leaves alone, and global fetch() sends requests for SSR_ORIGIN over that socket.
 * Every other fetch() is untouched.
 *
 * @param {() => import('node:http').RequestListener | undefined} handler the API app, once it exists
 */
export async function startSsrSocket(handler) {
  const socketPath = path.join(os.tmpdir(), `tcs-ssr-${process.pid}.sock`);
  try { fs.unlinkSync(socketPath); } catch {}
  const server = createServer((req, res) => {
    // A Unix socket has no peer address; report loopback (as lsnode does) so req.ip and rate limits work.
    Object.defineProperty(req.socket, 'remoteAddress', { value: '127.0.0.1', configurable: true });
    const h = handler();
    if (h) return h(req, res);
    res.statusCode = 503;
    res.end();
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    net.Server.prototype.listen.call(server, socketPath, resolve);
  });
  process.once('exit', () => { try { fs.unlinkSync(socketPath); } catch {} });

  const realFetch = globalThis.fetch;
  /** @type {typeof fetch} */
  const socketFetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith(`${SSR_ORIGIN}/`)) return realFetch(input, init);
    const u = new URL(url);
    const headers = Object.fromEntries(new Headers(init?.headers));
    const body = init?.body == null ? undefined : String(init.body);
    if (body !== undefined) headers['content-length'] = String(Buffer.byteLength(body));
    return new Promise((resolve, reject) => {
      const req = request({ socketPath, path: u.pathname + u.search, method: init?.method ?? 'GET', headers: { ...headers, host: 'localhost' } }, (res) => {
        const out = new Headers();
        for (const [k, v] of Object.entries(res.headers)) {
          if (Array.isArray(v)) v.forEach((x) => out.append(k, x));
          else if (v != null) out.set(k, v);
        }
        const status = res.statusCode ?? 502;
        const noBody = [101, 204, 205, 304].includes(status) || init?.method === 'HEAD';
        if (noBody) res.resume();
        resolve(new Response(noBody ? null : /** @type {any} */ (Readable.toWeb(res)), { status, statusText: res.statusMessage, headers: out }));
      });
      req.on('error', reject);
      init?.signal?.addEventListener('abort', () => req.destroy(init.signal?.reason), { once: true });
      req.end(body);
    });
  };
  globalThis.fetch = socketFetch;
}
