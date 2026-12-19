import { EventEmitter } from 'node:events';
import { IncomingMessage, ServerResponse } from 'node:http';

/** Unforgeable marker on sockets created by the in-process SSR bridge (cannot be spoofed over TCP). */
export const INTERNAL_SSR_SOCKET = Symbol.for('tcs.internalSsrSocket');

/**
 * Create a lightweight, fetch-compatible function backed directly by an Express app in-process.
 * Used by `hostinger.js` so React Router SSR loaders never depend on TCP loopback (`127.0.0.1`),
 * which fails under LiteSpeed's `lsnode.js` IPC socket virtualization on Hostinger Business plans.
 *
 * @param {import('express').Express} app
 * @returns {(input: string | URL, init?: RequestInit) => Promise<Response>}
 */
export function createInProcessFetch(app) {
  return (input, init = {}) => new Promise((resolve, reject) => {
    const url = new URL(String(input), 'http://127.0.0.1');
    const socket = Object.assign(new EventEmitter(), {
      remoteAddress: '127.0.0.1',
      remoteFamily: 'IPv4',
      readable: true,
      writable: true,
      destroyed: false,
      [INTERNAL_SSR_SOCKET]: true,
      cork() {},
      uncork() {},
      destroy() { this.destroyed = true; },
      setTimeout() { return this; },
      setNoDelay() { return this; },
      setKeepAlive() { return this; },
      ref() { return this; },
      unref() { return this; },
      write() { return true; },
      end(cb) { if (typeof cb === 'function') cb(); return this; },
    });

    const req = new IncomingMessage(/** @type {any} */ (socket));
    req.method = (init.method ?? 'GET').toUpperCase();
    req.url = url.pathname + url.search;

    /** @type {Record<string, string>} */
    const reqHeaders = {};
    if (init.headers) {
      new Headers(init.headers).forEach((value, key) => {
        reqHeaders[key.toLowerCase()] = value;
      });
    }
    reqHeaders.host ??= url.host || '127.0.0.1';
    const bodyBuf = init.body != null
      ? (typeof init.body === 'string' ? Buffer.from(init.body) : Buffer.from(/** @type {any} */ (init.body)))
      : null;
    if (bodyBuf) reqHeaders['content-length'] ??= String(bodyBuf.byteLength);
    req.headers = reqHeaders;

    if (bodyBuf) req.push(bodyBuf);
    req.push(null);

    const res = new ServerResponse(req);
    /** @type {any} */
    const rawRes = res;
    /** @type {Buffer[]} */
    const chunks = [];
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      const outHeaders = new Headers();
      for (const [k, v] of Object.entries(res.getHeaders())) {
        if (v === undefined) continue;
        if (Array.isArray(v)) {
          for (const item of v) outHeaders.append(k, String(item));
        } else {
          outHeaders.set(k, String(v));
        }
      }
      const status = res.statusCode || 200;
      // Status codes like 204/304 must not receive a body in Web Response.
      const body = status === 204 || status === 304 ? null : Buffer.concat(chunks);
      Object.defineProperty(res, 'writableEnded', { value: true, configurable: true });
      Object.defineProperty(res, 'writableFinished', { value: true, configurable: true });
      res.emit('finish');
      resolve(new Response(body, { status, statusText: res.statusMessage || '', headers: outHeaders }));
    };

    const pushChunk = (/** @type {unknown} */ chunk, /** @type {BufferEncoding | undefined} */ enc) => {
      if (chunk == null) return;
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), enc ?? 'utf8'));
    };

    rawRes.write = (/** @type {any} */ chunk, /** @type {any} */ encoding, /** @type {any} */ cb) => {
      const enc = typeof encoding === 'string' ? /** @type {BufferEncoding} */ (encoding) : undefined;
      pushChunk(chunk, enc);
      const done = typeof encoding === 'function' ? encoding : cb;
      if (typeof done === 'function') done();
      return true;
    };

    rawRes.end = (/** @type {any} */ chunk, /** @type {any} */ encoding, /** @type {any} */ cb) => {
      let data = chunk;
      let enc = encoding;
      let done = cb;
      if (typeof data === 'function') {
        done = data;
        data = undefined;
        enc = undefined;
      } else if (typeof enc === 'function') {
        done = enc;
        enc = undefined;
      }
      if (data !== undefined) pushChunk(data, typeof enc === 'string' ? /** @type {BufferEncoding} */ (enc) : undefined);
      finish();
      if (typeof done === 'function') done();
      return res;
    };

    res.on('error', reject);
    /** @type {any} */ (app)(req, res, (/** @type {unknown} */ err) => {
      if (err) reject(err);
      else if (!settled) {
        res.statusCode = 404;
        finish();
      }
    });
  });
}
