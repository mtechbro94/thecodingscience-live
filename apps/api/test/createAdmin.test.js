import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { ensureAdmin } from '../src/db/createAdmin.js';
import { verifyPassword } from '../src/lib/passwords.js';
import { closeAll, createUser, db, resetDb } from './helpers.js';

afterAll(closeAll);
beforeEach(resetDb);

const input = { email: 'Owner@Example.com', password: 'a-long-real-password-42' };

describe('ensureAdmin', () => {
  it('creates the admin once and never touches it again', async () => {
    expect(await ensureAdmin(db, input)).toBe('created');
    const admin = await db('users').where({ email: 'owner@example.com' }).first();
    expect(admin).toMatchObject({ role: 'admin', status: 'active', name: 'Site Admin' });
    expect(await verifyPassword(input.password, admin.password_hash)).toBe(true);

    expect(await ensureAdmin(db, { ...input, password: 'a-different-password-99' })).toBe('exists');
    const after = await db('users').where({ id: admin.id }).first('password_hash');
    expect(after.password_hash).toBe(admin.password_hash);
  });

  it('refuses to promote an existing student or trainer', async () => {
    await createUser({ email: 'owner@example.com', role: 'student' });
    await expect(ensureAdmin(db, input)).rejects.toThrow(/student account/);
    expect((await db('users').where({ email: 'owner@example.com' }).first('role')).role).toBe('student');
  });

  it('rejects missing, short or placeholder credentials', async () => {
    await expect(ensureAdmin(db, {})).rejects.toThrow();
    await expect(ensureAdmin(db, { email: 'a@b.co', password: 'short' })).rejects.toThrow(/at least 12/);
    await expect(ensureAdmin(db, { email: 'a@b.co', password: 'change-me-please-now' })).rejects.toThrow(/placeholder/);
    expect(await db('users').count({ n: '*' }).first()).toMatchObject({ n: 0 });
  });
});
