/**
 * Course page marketing fields: a struck-through original price, who the course is for,
 * and a public preview video (YouTube, Vimeo or Drive link).
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE courses
      ADD COLUMN original_price_paise integer CHECK (original_price_paise >= 0),
      ADD COLUMN audience text[] NOT NULL DEFAULT '{}',
      ADD COLUMN preview_url text;
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw('ALTER TABLE courses DROP COLUMN preview_url, DROP COLUMN audience, DROP COLUMN original_price_paise;');
}
