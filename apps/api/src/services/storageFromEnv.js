import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { localStorage, r2Storage } from './storage.js';

const apiRoot = fileURLToPath(new URL('../../', import.meta.url));

/** Pick the storage driver from env (STORAGE_DRIVER=local|r2). */
export function storageFromEnv() {
  if (env.STORAGE_DRIVER === 'r2') {
    const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = env;
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
      throw new Error('STORAGE_DRIVER=r2 needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_URL');
    }
    return r2Storage({ accountId: R2_ACCOUNT_ID, accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, bucket: R2_BUCKET, publicUrl: R2_PUBLIC_URL });
  }
  return localStorage({ dir: path.resolve(apiRoot, env.UPLOAD_DIR), apiOrigin: env.API_ORIGIN, secret: env.SESSION_SECRET });
}
