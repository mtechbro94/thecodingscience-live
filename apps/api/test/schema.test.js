import { afterAll, describe, expect, it } from 'vitest';
import { closeAll, db } from './helpers.js';

afterAll(closeAll);

const EXPECTED_TABLES = [
  'users', 'trainer_profiles', 'otp_codes', 'password_resets', 'sessions', 'audit_log', 'media', 'rate_limits',
  'courses', 'course_modules', 'course_recordings', 'course_resources', 'course_reviews',
  'career_tracks', 'career_track_courses', 'combo_programs', 'combo_program_courses',
  'orders', 'payments', 'enrollments', 'coupons', 'coupon_redemptions', 'unclaimed_payments',
  'blogs', 'content_blocks', 'settings', 'translations', 'success_stories', 'team_members',
  'internships', 'internship_applications', 'trainer_positions', 'trainer_applications',
  'contact_messages', 'newsletter_subscribers', 'notifications', 'analytics_events',
];

describe('schema (architecture §7)', () => {
  it('creates every table', async () => {
    const { rows } = await db.raw(`select table_name from information_schema.tables where table_schema = 'public'`);
    const names = rows.map((/** @type {{table_name: string}} */ r) => r.table_name);
    for (const t of EXPECTED_TABLES) expect(names, t).toContain(t);
  });

  it('enforces core invariants', async () => {
    const [u] = await db('users').insert({ email: 'Case@Example.com', name: 'S' }).returning('*');
    // citext: email uniqueness is case-insensitive
    await expect(db('users').insert({ email: 'case@example.COM', name: 'T' })).rejects.toThrow(/unique/i);
    // trainers/admins need a login method
    await expect(db('users').insert({ email: 'x@y.z', name: 'T', role: 'trainer' })).rejects.toThrow(/users_login_method/);

    const [c] = await db('courses').insert({ slug: 'c1', title: 'Intro to Python', price_paise: 100 }).returning('*');
    // order totals must add up
    await expect(db('orders').insert({ user_id: u.id, item_type: 'course', item_id: c.id, subtotal_paise: 100, discount_paise: 10, total_paise: 100 })).rejects.toThrow(/orders_total/);
    // one enrollment per user/course
    await db('enrollments').insert({ user_id: u.id, course_id: c.id });
    await expect(db('enrollments').insert({ user_id: u.id, course_id: c.id })).rejects.toThrow(/unique/i);
    // review rating range
    await expect(db('course_reviews').insert({ course_id: c.id, user_id: u.id, rating: 6 })).rejects.toThrow(/check/i);
  });

  it('maintains full-text search vectors and updated_at', async () => {
    const [c] = await db('courses').insert({ slug: 'ml', title: 'Machine Learning Bootcamp', price_paise: 0 }).returning('*');
    const hits = await db('courses').whereRaw(`search @@ websearch_to_tsquery('english', ?)`, ['learning']).pluck('id');
    expect(hits).toContain(c.id);
    await new Promise((r) => setTimeout(r, 10));
    const [after] = await db('courses').where({ id: c.id }).update({ title: 'ML Bootcamp' }).returning('*');
    expect(after.updated_at.getTime()).toBeGreaterThan(c.updated_at.getTime());
  });

  it('rolls back cleanly and re-applies', async () => {
    // down() must work, or cutover rollbacks are unsafe. Roll everything back, then forward again.
    await db.migrate.rollback(undefined, true);
    const { rows } = await db.raw(`select count(*)::int n from information_schema.tables where table_schema = 'public' and table_name = 'users'`);
    expect(rows[0].n).toBe(0);
    await db.migrate.latest();
  });
});
