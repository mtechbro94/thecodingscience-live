/**
 * Environment defaults for the Hostinger single-process server. Imported first by hostinger.js so it runs
 * before config/env.js parses process.env.
 * - The app always sits behind Hostinger's HTTPS proxy: without trust proxy, secure session cookies are
 *   never set and nobody can sign in.
 * - There is no separate worker process on these plans, so the mail queue always runs in-process.
 */
process.env.TRUST_PROXY ??= 'true';
if (process.env.WORKER === 'separate') {
  console.warn('WORKER=separate ignored: Hostinger runs one process, so the mail queue runs in-process');
}
process.env.WORKER = 'inline';
