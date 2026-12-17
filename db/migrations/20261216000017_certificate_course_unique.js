/**
 * Scope certificate uniqueness to auto-issued course certificates (kind = 'course') so a student
 * can hold course, program, internship, appreciation, or participation certificates linked to a course.
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE certificates DROP CONSTRAINT IF EXISTS certificates_user_id_course_id_key;
    CREATE UNIQUE INDEX IF NOT EXISTS certificates_course_user_uidx
      ON certificates (user_id, course_id)
      WHERE kind = 'course' AND user_id IS NOT NULL AND course_id IS NOT NULL;
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP INDEX IF EXISTS certificates_course_user_uidx;
    DELETE FROM certificates k
      USING certificates dup
      WHERE k.id > dup.id
        AND k.user_id IS NOT NULL
        AND k.course_id IS NOT NULL
        AND k.user_id = dup.user_id
        AND k.course_id = dup.course_id;
    ALTER TABLE certificates ADD CONSTRAINT certificates_user_id_course_id_key UNIQUE (user_id, course_id);
  `);
}
