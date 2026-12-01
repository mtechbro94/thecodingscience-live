/** Trainer applications keep the cover letter the old site collected (and the new form can send). */
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw('ALTER TABLE trainer_applications ADD COLUMN cover_letter text');
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw('ALTER TABLE trainer_applications DROP COLUMN IF EXISTS cover_letter');
}
