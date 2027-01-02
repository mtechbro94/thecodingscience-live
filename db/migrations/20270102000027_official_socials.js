/**
 * Update `settings.socials` to the official brand social links (Instagram, YouTube, Facebook,
 * LinkedIn, Telegram, Website).
 */

const OFFICIAL_SOCIALS = {
  instagram: 'https://instagram.com/thecodingscience',
  youtube: 'https://youtube.com/@thecodingscience_jk',
  facebook: 'https://www.facebook.com/thecodingsciencejk',
  linkedin: 'https://linkedin.com/company/the-coding-science',
  telegram: 'https://t.me/thecodingscience_jk',
  website: 'https://thecodingscience.com',
};

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex('settings')
    .insert({ key: 'socials', value: JSON.stringify(OFFICIAL_SOCIALS) })
    .onConflict('key')
    .merge({ value: JSON.stringify(OFFICIAL_SOCIALS) });
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: social links remain editable via Admin -> Settings.
}
