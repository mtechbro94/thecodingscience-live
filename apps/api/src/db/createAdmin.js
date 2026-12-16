import { z } from 'zod';
import { hashPassword } from '../lib/passwords.js';

const adminSchema = z.object({
  email: z.email('ADMIN_EMAIL must be an email address').transform((e) => e.trim().toLowerCase()),
  name: z.string().trim().min(1).max(120).default('Site Admin'),
  password: z.string()
    .min(12, 'ADMIN_PASSWORD must be at least 12 characters')
    .max(72, 'ADMIN_PASSWORD must be at most 72 characters')
    .refine((p) => !/^(change-me|admin|password)/i.test(p), 'ADMIN_PASSWORD looks like a placeholder'),
});

/**
 * Create the admin account if it doesn't exist. Never changes an existing account: an admin with that
 * email is left as is (password included), and a student or trainer with that email is an error rather
 * than a silent promotion.
 * @param {import('knex').Knex} db
 * @param {{ email?: string, name?: string, password?: string }} input
 * @returns {Promise<'created' | 'exists'>}
 */
export async function ensureAdmin(db, input) {
  const parsed = adminSchema.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join('; '));
  const { email, name, password } = parsed.data;

  const existing = await db('users').where({ email }).first('id', 'role');
  if (existing) {
    if (existing.role === 'admin') return 'exists';
    throw new Error(`${email} already belongs to a ${existing.role} account; use a different ADMIN_EMAIL`);
  }
  await db('users').insert({ email, name, role: 'admin', status: 'active', password_hash: await hashPassword(password) });
  return 'created';
}

/** Reads ADMIN_EMAIL / ADMIN_NAME / ADMIN_PASSWORD (env, not argv, so the password stays out of shell history). */
export const adminFromEnv = () => ({ email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME || undefined, password: process.env.ADMIN_PASSWORD });
