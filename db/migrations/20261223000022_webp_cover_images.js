/**
 * Update seeded blog, programme, and course cover media records from `.jpg` to optimized `.webp`.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    UPDATE media
    SET
      storage_key = regexp_replace(storage_key, '\\.jpg$', '.webp'),
      url = regexp_replace(url, '\\.jpg$', '.webp'),
      mime = 'image/webp'
    WHERE (storage_key LIKE 'blog/%.jpg' OR storage_key LIKE 'programs/%.jpg' OR storage_key LIKE 'courses/%.jpg')
      AND url LIKE '/images/%.jpg';
  `);
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: WebP assets remain in public/images.
}
