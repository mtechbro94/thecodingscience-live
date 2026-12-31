/**
 * Update internship `external_form_url` to the new Google Form link (`https://forms.gle/qqKmY5Gfhtvt8j9j6`).
 */

const OLD_URL = 'https://forms.gle/T39ynWzZ89nNMsNi6';
const NEW_URL = 'https://forms.gle/qqKmY5Gfhtvt8j9j6';

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex('internships')
    .where({ external_form_url: OLD_URL })
    .orWhereNull('external_form_url')
    .update({ external_form_url: NEW_URL });
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: form URLs remain editable from Admin -> Internships.
}
