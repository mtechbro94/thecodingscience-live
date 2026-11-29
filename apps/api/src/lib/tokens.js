import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

/** URL-safe random token (password reset links, newsletter confirmations). */
export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('base64url');
}

/** 6-digit numeric code for OTP emails. */
export function otpCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/**
 * Keyed hash for storing OTPs and reset tokens; the DB only ever holds this.
 * @param {string} value
 */
export function hashToken(value) {
  return createHmac('sha256', env.SESSION_SECRET).update(value).digest('hex');
}

/** @param {string} value  @param {string} hash */
export function tokenMatches(value, hash) {
  const a = Buffer.from(hashToken(value), 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
