/**
 * Set `settings.whatsapp_number` to `+918899607117` for the floating WhatsApp button.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex('settings')
    .insert({ key: 'whatsapp_number', value: JSON.stringify('+918899607117') })
    .onConflict('key')
    .merge({ value: JSON.stringify('+918899607117') });
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: WhatsApp number remains editable via Admin -> Settings.
}
