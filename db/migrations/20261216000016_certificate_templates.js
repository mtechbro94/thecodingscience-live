/**
 * Support all 5 certificate templates (course, internship, program, appreciation, participation)
 * and allow issuing certificates outside a single course enrollment (e.g. internships, programs,
 * appreciation, or workshop participation).
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE certificates
      ALTER COLUMN user_id DROP NOT NULL,
      ALTER COLUMN course_id DROP NOT NULL;

    ALTER TABLE certificates
      ADD COLUMN kind text NOT NULL DEFAULT 'course' CHECK (kind IN ('course', 'internship', 'program', 'appreciation', 'participation')),
      ADD COLUMN title text,
      ADD COLUMN track_id bigint REFERENCES career_tracks(id) ON DELETE SET NULL,
      ADD COLUMN track_label text,
      ADD COLUMN domain text,
      ADD COLUMN period text,
      ADD COLUMN venue text;

    CREATE INDEX certificates_kind_idx ON certificates (kind, issued_at DESC);
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP INDEX IF EXISTS certificates_kind_idx;
    DELETE FROM certificates WHERE user_id IS NULL OR course_id IS NULL;
    ALTER TABLE certificates
      DROP COLUMN IF EXISTS venue,
      DROP COLUMN IF EXISTS period,
      DROP COLUMN IF EXISTS domain,
      DROP COLUMN IF EXISTS track_label,
      DROP COLUMN IF EXISTS track_id,
      DROP COLUMN IF EXISTS title,
      DROP COLUMN IF EXISTS kind;
    ALTER TABLE certificates
      ALTER COLUMN user_id SET NOT NULL,
      ALTER COLUMN course_id SET NOT NULL;
  `);
}
