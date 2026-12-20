/**
 * One-time update for `settings.contact_phone` to remove retired numbers (+91 788 965 2569, +91 70061 96821)
 * and attach dedicated department emails (management@, admin@, hr@thecodingscience.com).
 */

const CONTACT_DESKS = [
  { label: 'Management', hint: 'School partnerships & leadership inquiries', numbers: ['+91 99067 32680'], email: 'management@thecodingscience.com' },
  { label: 'Administration', hint: 'Admissions, batches & student support', numbers: ['+91 70068 85646'], email: 'admin@thecodingscience.com' },
  { label: 'HR', hint: 'Teaching roles & internship inquiries', numbers: ['+91 788 989 9153'], email: 'hr@thecodingscience.com' },
];

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex('settings')
    .insert({ key: 'contact_phone', value: JSON.stringify(CONTACT_DESKS) })
    .onConflict('key')
    .merge({ value: JSON.stringify(CONTACT_DESKS) });
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: contact desk updates remain editable via Admin -> Settings.
}
