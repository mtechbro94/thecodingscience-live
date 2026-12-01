import { createHash } from 'node:crypto';
import { env } from '../config/env.js';
import { randomToken } from '../lib/tokens.js';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ISSUERS = new Set(['https://accounts.google.com', 'accounts.google.com']);

/**
 * @typedef {{ sub: string, email: string, emailVerified: boolean, name: string, picture?: string }} GoogleProfile
 * @typedef {object} GoogleAuth
 * @property {() => boolean} configured
 * @property {(redirectUri: string) => { url: string, state: string, codeVerifier: string }} authorizationUrl
 * @property {(code: string, codeVerifier: string, redirectUri: string) => Promise<GoogleProfile>} exchangeCode
 */

/** @returns {GoogleAuth} */
export function googleAuth() {
  return {
    configured: () => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),

    authorizationUrl(redirectUri) {
      const state = randomToken(16);
      const codeVerifier = randomToken(32);
      const challenge = createHash('sha256').update(codeVerifier).digest('base64url');
      const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID ?? '',
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        prompt: 'select_account',
      });
      return { url: `${AUTH_URL}?${params}`, state, codeVerifier };
    },

    async exchangeCode(code, codeVerifier, redirectUri) {
      const res = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          code_verifier: codeVerifier,
          client_id: env.GOOGLE_CLIENT_ID ?? '',
          client_secret: env.GOOGLE_CLIENT_SECRET ?? '',
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Google token exchange failed (${res.status})`);
      const { id_token: idToken } = await res.json();
      // The ID token came straight from Google's token endpoint over TLS, so per OIDC Core §3.1.3.7
      // its claims can be used without re-verifying the signature. We still check iss/aud/exp.
      const claims = JSON.parse(Buffer.from(String(idToken).split('.')[1] ?? '', 'base64url').toString());
      if (!ISSUERS.has(claims.iss) || claims.aud !== env.GOOGLE_CLIENT_ID || claims.exp * 1000 < Date.now()) {
        throw new Error('Google ID token failed validation');
      }
      return {
        sub: String(claims.sub),
        email: String(claims.email).toLowerCase(),
        emailVerified: claims.email_verified === true,
        name: claims.name || String(claims.email).split('@')[0],
        picture: claims.picture,
      };
    },
  };
}
