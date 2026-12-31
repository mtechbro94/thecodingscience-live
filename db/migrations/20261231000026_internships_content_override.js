/**
 * Remove any stale CMS `content_blocks` override for `internships.title` / `internships.intro`
 * that still mentions "Teaching" so `en.js` ("Industrial Trainings & Internships") takes effect.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex('content_blocks')
    .where({ page: 'internships' })
    .whereIn('key', ['title', 'intro'])
    .whereRaw(`value::text ilike '%Teaching%'`)
    .del();
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: future Admin -> Site content edits remain preserved.
}
