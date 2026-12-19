/**
 * Public syllabus/brochure PDF links on courses and career tracks.
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE courses ADD COLUMN brochure_url text;
    ALTER TABLE career_tracks ADD COLUMN brochure_url text;
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    ALTER TABLE career_tracks DROP COLUMN IF EXISTS brochure_url;
    ALTER TABLE courses DROP COLUMN IF EXISTS brochure_url;
  `);
}
