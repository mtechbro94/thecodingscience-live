// Type-only augmentation for JSDoc checking (tsc --checkJs). No runtime code.
import type { Role } from '@tcs/shared';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    role?: Role;
    csrfToken?: string;
    /** Storage keys this session was allowed to upload, until completed. */
    uploads?: string[];
    /** Media ids completed by this session (lets anonymous applicants attach their résumé). */
    media?: number[];
    /** Trainer who passed the password step but not yet the OTP step. */
    pendingOtpUserId?: number;
    /** In-flight Google OAuth request. */
    oauth?: { state: string; codeVerifier: string; next?: string };
  }
}
