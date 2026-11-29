/**
 * Locale handling for public reads (architecture §4: English default, /hi prefix on the web).
 * The web app passes ?locale=hi; anything else is English.
 */

/** @param {import('express').Request} req @returns {'en' | 'hi'} */
export const reqLocale = (req) => (req.query?.locale === 'hi' ? 'hi' : 'en');

/**
 * Overlay translated fields onto rows in place. English (or no rows) is a no-op, and a missing
 * translation keeps the English value.
 * @template {Record<string, any>} T
 * @param {import('knex').Knex} db
 * @param {import('@tcs/shared').TranslatableType} type
 * @param {T[]} rows
 * @param {'en' | 'hi'} locale
 * @param {string} [idKey]
 * @returns {Promise<T[]>}
 */
export async function translate(db, type, rows, locale, idKey = 'id') {
  if (locale === 'en' || !rows.length) return rows;
  const ids = [...new Set(rows.map((r) => r[idKey]).filter((x) => x != null).map(Number))];
  if (!ids.length) return rows;
  const found = await db('translations').where({ entity_type: type, locale }).whereIn('entity_id', ids).select('entity_id', 'field', 'value');
  /** @type {Map<number, Record<string, string>>} */
  const byId = new Map();
  for (const t of found) {
    const id = Number(t.entity_id);
    byId.set(id, { ...byId.get(id), [t.field]: t.value });
  }
  for (const row of rows) Object.assign(row, byId.get(Number(row[idKey])) ?? {});
  return rows;
}

/** Same as translate() for a single row (or null). @template {Record<string, any>} T @param {import('knex').Knex} db @param {import('@tcs/shared').TranslatableType} type @param {T | null | undefined} row @param {'en' | 'hi'} locale */
export async function translateOne(db, type, row, locale) {
  if (row) await translate(db, type, [row], locale);
  return row;
}
