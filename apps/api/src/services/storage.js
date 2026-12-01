import { createHmac, timingSafeEqual } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

/**
 * File storage behind one small interface (architecture §10 "File & image uploads"). The browser
 * uploads straight to storage with a presigned PUT; the API only signs and then records a media row.
 * Keys look like public/<purpose>/<yyyy>/<mm>/<random>.<ext> or private/<purpose>/…
 *
 * @typedef {object} Storage
 * @property {string} driver
 * @property {(key: string, o: { mime: string, size: number }) => Promise<{ url: string, method: 'PUT', headers: Record<string, string> }>} presignPut
 * @property {(key: string) => Promise<{ size: number } | null>} head
 * @property {(key: string) => string} publicUrl
 * @property {(key: string, seconds?: number) => Promise<string>} signedGetUrl
 */

const UPLOAD_TTL = 15 * 60;

/**
 * Local disk (development and single-box deploys). The "presigned" URL points back at the API,
 * which checks an HMAC signature before writing.
 * @param {{ dir: string, apiOrigin: string, secret: string }} cfg
 * @returns {Storage & { verify: (q: Record<string, unknown>, op: 'put' | 'get') => { key: string, mime?: string, size?: number } | null, write: (key: string, body: NodeJS.ReadableStream, maxBytes: number) => Promise<number>, read: (key: string) => NodeJS.ReadableStream, file: (key: string) => string }}
 */
export function localStorage({ dir, apiOrigin, secret }) {
  const root = path.resolve(dir);
  const sign = (/** @type {string} */ payload) => createHmac('sha256', secret).update(payload).digest('base64url');
  const file = (/** @type {string} */ key) => {
    const full = path.resolve(root, key);
    if (!full.startsWith(root + path.sep)) throw new Error('Invalid storage key');
    return full;
  };
  const sigOk = (/** @type {string} */ payload, /** @type {unknown} */ sig) => {
    if (typeof sig !== 'string') return false;
    const a = Buffer.from(sign(payload)); const b = Buffer.from(sig);
    return a.length === b.length && timingSafeEqual(a, b);
  };

  return {
    driver: 'local',
    async presignPut(key, { mime, size }) {
      const exp = Math.floor(Date.now() / 1000) + UPLOAD_TTL;
      const sig = sign(`put\n${key}\n${mime}\n${size}\n${exp}`);
      const q = new URLSearchParams({ key, mime, size: String(size), exp: String(exp), sig });
      return { url: `${apiOrigin}/api/v1/uploads/local?${q}`, method: 'PUT', headers: { 'Content-Type': mime } };
    },
    verify(q, op) {
      const key = String(q.key ?? ''); const exp = Number(q.exp);
      if (!key || !Number.isFinite(exp) || exp < Date.now() / 1000) return null;
      if (op === 'put') {
        const mime = String(q.mime ?? ''); const size = Number(q.size);
        return sigOk(`put\n${key}\n${mime}\n${size}\n${exp}`, q.sig) ? { key, mime, size } : null;
      }
      return sigOk(`get\n${key}\n${exp}`, q.sig) ? { key } : null;
    },
    async write(key, body, maxBytes) {
      const target = file(key);
      await mkdir(path.dirname(target), { recursive: true });
      let bytes = 0;
      const limit = new Transform({
        transform(chunk, _enc, cb) {
          bytes += chunk.length;
          cb(bytes > maxBytes ? new Error('File is larger than allowed') : null, chunk);
        },
      });
      try {
        await pipeline(body, limit, createWriteStream(target));
      } catch (err) {
        await rm(target, { force: true });
        throw err;
      }
      return bytes;
    },
    read: (key) => createReadStream(file(key)),
    file,
    async head(key) {
      const s = await stat(file(key)).catch(() => null);
      return s?.isFile() ? { size: s.size } : null;
    },
    publicUrl: (key) => `${apiOrigin}/media/${key}`,
    async signedGetUrl(key, seconds = 300) {
      const exp = Math.floor(Date.now() / 1000) + seconds;
      const q = new URLSearchParams({ key, exp: String(exp), sig: sign(`get\n${key}\n${exp}`) });
      return `${apiOrigin}/api/v1/media/file?${q}`;
    },
  };
}

/**
 * Cloudflare R2 (S3-compatible). Needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 * R2_BUCKET and R2_PUBLIC_URL (the bucket's public/custom domain for public/ keys).
 * @param {{ accountId: string, accessKeyId: string, secretAccessKey: string, bucket: string, publicUrl: string }} cfg
 * @returns {Storage}
 */
export function r2Storage(cfg) {
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  return {
    driver: 'r2',
    async presignPut(key, { mime, size }) {
      const url = await getSignedUrl(client, new PutObjectCommand({ Bucket: cfg.bucket, Key: key, ContentType: mime, ContentLength: size }), { expiresIn: UPLOAD_TTL });
      return { url, method: 'PUT', headers: { 'Content-Type': mime } };
    },
    async head(key) {
      try {
        const res = await client.send(new HeadObjectCommand({ Bucket: cfg.bucket, Key: key }));
        return { size: Number(res.ContentLength ?? 0) };
      } catch {
        return null;
      }
    },
    publicUrl: (key) => `${cfg.publicUrl.replace(/\/$/, '')}/${key}`,
    signedGetUrl: (key, seconds = 300) => getSignedUrl(client, new GetObjectCommand({ Bucket: cfg.bucket, Key: key, ResponseContentDisposition: 'attachment' }), { expiresIn: seconds }),
  };
}
