import bcrypt from 'bcryptjs';

const COST = 12;

/** @param {string} plain */
export function hashPassword(plain) {
  return bcrypt.hash(plain, COST);
}

/**
 * Verify against bcrypt hashes, including legacy PHP password_hash() output ($2y$),
 * which is the same algorithm under a different prefix.
 * @param {string} plain
 * @param {string | null | undefined} hash
 */
export async function verifyPassword(plain, hash) {
  if (!hash) return false;
  try {
    return await bcrypt.compare(plain, hash.replace(/^\$2y\$/, '$2b$'));
  } catch {
    return false;
  }
}

/** Legacy prefix or a lower cost factor → re-hash on the next successful login. @param {string} hash */
export function needsRehash(hash) {
  if (!hash.startsWith('$2b$')) return true;
  return Number(hash.slice(4, 6)) < COST;
}

/** Constant-ish time dummy compare so unknown emails take as long as wrong passwords. */
/** @type {Promise<string> | undefined} */
let dummy;
export async function burnTime() {
  dummy ??= bcrypt.hash('dummy-password', COST);
  await bcrypt.compare('x', await dummy);
}
