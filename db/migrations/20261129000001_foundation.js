/** Extensions, enum types, the updated_at trigger, and infra tables (sessions, rate limits). */
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE EXTENSION IF NOT EXISTS citext;
    CREATE EXTENSION IF NOT EXISTS pg_trgm;

    CREATE TYPE user_role AS ENUM ('student', 'trainer', 'admin');
    CREATE TYPE user_status AS ENUM ('active', 'deactivated', 'pending');
    CREATE TYPE course_level AS ENUM ('beginner', 'intermediate', 'advanced', 'all');
    CREATE TYPE publish_status AS ENUM ('draft', 'published', 'archived');
    CREATE TYPE blog_status AS ENUM ('draft', 'review', 'published');
    CREATE TYPE order_status AS ENUM ('pending', 'paid', 'failed', 'cancelled', 'refunded');
    CREATE TYPE order_item_type AS ENUM ('course', 'career_track', 'combo');
    CREATE TYPE payment_method AS ENUM ('razorpay', 'upi');
    CREATE TYPE payment_status AS ENUM ('created', 'submitted', 'captured', 'verified', 'rejected', 'failed');
    CREATE TYPE enrollment_status AS ENUM ('active', 'revoked');
    CREATE TYPE coupon_type AS ENUM ('pct', 'fixed');
    CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected');
    CREATE TYPE application_status AS ENUM ('new', 'shortlisted', 'accepted', 'rejected');
    CREATE TYPE message_status AS ENUM ('new', 'read', 'replied');
    CREATE TYPE internship_category AS ENUM ('teaching', 'industrial');
    CREATE TYPE subscriber_status AS ENUM ('pending', 'confirmed', 'unsubscribed');

    CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

    CREATE TABLE sessions (
      sid varchar PRIMARY KEY,
      sess jsonb NOT NULL,
      expire timestamptz NOT NULL
    );
    CREATE INDEX sessions_expire_idx ON sessions (expire);

    CREATE TABLE rate_limits (
      key text PRIMARY KEY,
      hits integer NOT NULL,
      reset_at timestamptz NOT NULL
    );
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP TABLE IF EXISTS rate_limits, sessions;
    DROP FUNCTION IF EXISTS set_updated_at();
    DROP TYPE IF EXISTS subscriber_status, internship_category, message_status, application_status, review_status,
      coupon_type, enrollment_status, payment_status, payment_method, order_item_type, order_status, blog_status,
      publish_status, course_level, user_status, user_role;
  `);
}
