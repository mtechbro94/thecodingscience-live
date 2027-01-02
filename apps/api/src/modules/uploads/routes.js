import express, { Router } from 'express';
import { z } from 'zod';
import { completeUploadSchema, idParam, presignSchema, UPLOAD_PURPOSES } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { limiter } from '../../middleware/rateLimit.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { env } from '../../config/env.js';
import { handle } from '../../lib/http.js';
import { randomToken } from '../../lib/tokens.js';

const EXT = /** @type {Record<string, string>} */ ({
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf',
  'application/zip': 'zip', 'application/x-zip-compressed': 'zip', 'text/plain': 'txt', 'text/csv': 'csv',
  'application/x-ipynb+json': 'ipynb', 'application/json': 'json',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
});

/** Purpose encoded in a storage key (public/<purpose>/…). @param {string} key */
export const purposeOf = (key) => key.split('/')[1];

/** Verify magic bytes for common image/PDF uploads to reject spoofed HTML/scripts. @param {Buffer} buf @param {string} mime */
function hasValidMagicBytes(buf, mime) {
  if (mime === 'image/png') return buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === 'image/jpeg') return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/gif') return buf.length >= 6 && (buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a');
  if (mime === 'image/webp') return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  if (mime === 'application/pdf') return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
  return true;
}

/**
 * Uploads (architecture §6 "Platform"): presign → browser PUTs the file → complete registers a
 * media row. Only keys presigned for this session can be completed.
 * @param {{ db: import('knex').Knex, storage: import('../../services/storage.js').Storage }} deps
 */
export function uploadRoutes({ db, storage }) {
  const r = Router();
  const presignLimit = limiter(db, 'uploads', { windowMs: 60 * 60_000, limit: 60 });

  r.post('/uploads/presign', presignLimit, validate('body', presignSchema), handle(async (req, res) => {
    const { purpose, mime, size } = res.locals.body;
    const spec = UPLOAD_PURPOSES[purpose];
    const role = res.locals.user?.role ?? 'anonymous';
    if (!spec.roles.includes(role)) throw new AppError(role === 'anonymous' ? 'unauthenticated' : 'forbidden', 'You cannot upload this kind of file');
    const now = new Date();
    const key = `${spec.private ? 'private' : 'public'}/${purpose}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomToken().slice(0, 24)}.${EXT[mime] ?? 'bin'}`;
    req.session.uploads = [...(req.session.uploads ?? []).slice(-19), key];
    const put = await storage.presignPut(key, { mime, size });
    return { data: { key, ...put } };
  }));

  r.post('/uploads/complete', validate('body', completeUploadSchema), handle(async (req, res) => {
    const { key, alt } = res.locals.body;
    if (!req.session.uploads?.includes(key)) throw new AppError('forbidden', 'This upload was not started in this session');
    const spec = UPLOAD_PURPOSES[purposeOf(key)];
    if (!spec) throw new AppError('bad_request', 'Unknown upload purpose');
    const head = await storage.head(key);
    if (!head) throw new AppError('bad_request', 'The file has not finished uploading');
    if (head.size > spec.maxBytes) throw new AppError('bad_request', 'The file is larger than allowed');
    const ext = key.split('.').pop();
    const mime = Object.entries(EXT).find(([, e]) => e === ext)?.[0] ?? 'application/octet-stream';
    if (typeof (/** @type {any} */ (storage)).read === 'function') {
      const chunks = [];
      let total = 0;
      for await (const chunk of (/** @type {any} */ (storage)).read(key)) {
        chunks.push(chunk);
        total += chunk.length;
        if (total >= 16) break;
      }
      if (!hasValidMagicBytes(Buffer.concat(chunks), mime)) {
        throw new AppError('bad_request', 'Uploaded file content does not match its declared type');
      }
    }
    const [media] = await db('media').insert({
      storage_key: key, url: spec.private ? '' : storage.publicUrl(key), mime, size: head.size, alt: alt ?? null,
      is_private: spec.private, uploaded_by: res.locals.user?.id ?? null,
    }).returning(['id', 'url', 'mime', 'size', 'is_private']);
    req.session.uploads = req.session.uploads.filter((k) => k !== key);
    req.session.media = [...(req.session.media ?? []).slice(-19), media.id];
    res.status(201);
    return { data: media };
  }));

  // Short-lived link to a private file (résumés). Admins only.
  r.get('/media/:id/url', requireRole('admin'), validate('params', idParam), handle(async (_req, res) => {
    const m = await db('media').where({ id: res.locals.params.id }).first('storage_key', 'url', 'is_private');
    if (!m) throw notFound('File');
    return { data: { url: m.is_private ? await storage.signedGetUrl(m.storage_key) : m.url } };
  }));

  return r;
}

/**
 * Local-driver endpoints: the signed PUT target and signed private GETs. Mounted before the JSON
 * parser and outside CSRF, because the HMAC signature is the authorisation.
 * @param {ReturnType<typeof import('../../services/storage.js').localStorage>} storage
 */
export function localStorageRoutes(storage) {
  const r = Router();
  // Uploaded bytes are user content: never sniff them as HTML or run them as a page.
  r.use((_req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" }); next(); });
  r.put('/api/v1/uploads/local', handle(async (req, res) => {
    const ok = storage.verify(/** @type {any} */ (req.query), 'put');
    if (!ok) throw new AppError('forbidden', 'Upload link is invalid or expired');
    if ((req.get('content-type') ?? '').split(';')[0] !== ok.mime) throw new AppError('bad_request', 'Content-Type does not match the signed upload');
    const declared = Number(req.get('content-length') ?? 0);
    if (declared && declared > (ok.size ?? 0)) throw new AppError('bad_request', 'File is larger than the signed size');
    await storage.write(ok.key, req, ok.size ?? 0).catch((err) => { throw new AppError('bad_request', err.message); });
    res.set('Access-Control-Allow-Origin', env.WEB_ORIGIN);
    res.status(200).end();
  }));
  r.options('/api/v1/uploads/local', (_req, res) => {
    res.set({ 'Access-Control-Allow-Origin': env.WEB_ORIGIN, 'Access-Control-Allow-Methods': 'PUT', 'Access-Control-Allow-Headers': 'Content-Type' }).status(204).end();
  });
  r.get('/api/v1/media/file', (req, res, next) => {
    const ok = storage.verify(/** @type {any} */ (req.query), 'get');
    if (!ok) return next(new AppError('forbidden', 'Link is invalid or expired'));
    res.set({ 'Cache-Control': 'private, max-age=60', 'Content-Disposition': 'attachment' });
    res.sendFile(storage.file(ok.key), (err) => { if (err) next(notFound('File')); });
  });
  r.use('/media/public', express.static(storage.file('public/x').replace(/[\\/]x$/, ''), {
    maxAge: '30d', immutable: true,
    setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
  }));
  return r;
}

export const mediaIdSchema = z.coerce.number().int().positive();
