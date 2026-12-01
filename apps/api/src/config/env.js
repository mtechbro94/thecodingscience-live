import { z } from 'zod';

const bool = z.enum(['true', 'false', '1', '0']).transform((v) => v === 'true' || v === '1');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().default(4000),
  WEB_ORIGIN: z.url().default('http://localhost:5173'),
  API_ORIGIN: z.url().default('http://localhost:4000'),
  DATABASE_URL: z.string().default('postgres://tcs:tcs@localhost:5432/tcs'),
  TEST_DATABASE_URL: z.string().optional(),
  SESSION_SECRET: z.string().min(16).default('dev-only-session-secret-change-me'),
  COOKIE_DOMAIN: z.string().optional().transform((v) => v || undefined),
  TRUST_PROXY: bool.default(false),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),

  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().int().default(1025),
  SMTP_USER: z.string().optional().transform((v) => v || undefined),
  SMTP_PASS: z.string().optional().transform((v) => v || undefined),
  MAIL_FROM: z.string().default('The Coding Science <no-reply@thecodingscience.com>'),

  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  // Defaults; override per environment.
  UPI_ID: z.string().default('u.e1@ybl'),
  UPI_PAYEE: z.string().default('The Coding Science'),

  STORAGE_DRIVER: z.enum(['local', 'r2']).default('local'),
  UPLOAD_DIR: z.string().default('uploads'),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET: z.string().optional(),
  R2_PUBLIC_URL: z.string().optional(),
  WORKER: z.enum(['inline', 'separate']).default('inline'),
  ADMIN_ALERT_EMAIL: z.string().optional().transform((v) => v || undefined),
});

/** @typedef {z.infer<typeof schema>} Env */

/** @returns {Env} */
function load() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    // Fail fast at boot with a readable list of what's wrong.
    const issues = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production' && (env.SESSION_SECRET.length < 32 || /^(dev-only|change-me)/.test(env.SESSION_SECRET))) {
    throw new Error('SESSION_SECRET must be a random string of at least 32 characters in production');
  }
  return env;
}

export const env = load();
export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
export const databaseUrl = isTest ? (env.TEST_DATABASE_URL ?? env.DATABASE_URL) : env.DATABASE_URL;
