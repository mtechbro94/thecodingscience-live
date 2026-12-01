/**
 * Batches (several intakes per course with their own start, schedule and seats), live class sessions
 * with join links and reminders, and completion certificates with a public verification code.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE course_batches (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      name text NOT NULL,
      starts_at timestamptz NOT NULL,
      schedule text,
      mode text NOT NULL DEFAULT 'online' CHECK (mode IN ('online', 'offline', 'hybrid')),
      seats integer CHECK (seats > 0),
      meet_url text,
      status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'completed')),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX course_batches_course_idx ON course_batches (course_id, starts_at);
    CREATE TRIGGER course_batches_updated_at BEFORE UPDATE ON course_batches FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    ALTER TABLE enrollments ADD COLUMN batch_id bigint REFERENCES course_batches(id) ON DELETE SET NULL;
    CREATE INDEX enrollments_batch_idx ON enrollments (batch_id) WHERE batch_id IS NOT NULL;
    ALTER TABLE orders ADD COLUMN batch_id bigint REFERENCES course_batches(id) ON DELETE SET NULL;

    CREATE TABLE class_sessions (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      batch_id bigint NOT NULL REFERENCES course_batches(id) ON DELETE CASCADE,
      title text NOT NULL,
      starts_at timestamptz NOT NULL,
      duration_min integer NOT NULL DEFAULT 120 CHECK (duration_min BETWEEN 15 AND 600),
      join_url text,
      reminder_sent_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX class_sessions_batch_idx ON class_sessions (batch_id, starts_at);
    CREATE INDEX class_sessions_reminder_idx ON class_sessions (starts_at) WHERE reminder_sent_at IS NULL;

    CREATE TABLE certificates (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      code text NOT NULL UNIQUE,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      name text NOT NULL,
      issued_by bigint REFERENCES users(id) ON DELETE SET NULL,
      issued_at timestamptz NOT NULL DEFAULT now(),
      revoked_at timestamptz,
      UNIQUE (user_id, course_id)
    );
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP TABLE IF EXISTS certificates, class_sessions;
    ALTER TABLE orders DROP COLUMN IF EXISTS batch_id;
    ALTER TABLE enrollments DROP COLUMN IF EXISTS batch_id;
    DROP TABLE IF EXISTS course_batches;
  `);
}
