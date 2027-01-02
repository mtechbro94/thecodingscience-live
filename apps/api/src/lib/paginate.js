/**
 * Run a list query with page/limit and a total count. Returns the standard { data, meta } shape.
 * @param {import('knex').Knex.QueryBuilder} query  base query (filters applied, no select/order/limit)
 * @param {{ page: number, limit: number }} p
 * @param {(q: import('knex').Knex.QueryBuilder) => import('knex').Knex.QueryBuilder} select  adds columns + order
 */
export async function paginate(query, { page, limit }, select) {
  const [{ total }] = await query.clone().clearSelect().clearOrder().count({ total: '*' });
  const data = await select(query.clone()).limit(limit).offset((page - 1) * limit);
  const n = Number(total);
  return { data, meta: { page, limit, total: n, pages: Math.max(1, Math.ceil(n / limit)) } };
}

/** Escape SQL LIKE/ILIKE wildcards (`%`, `_`, `\`). @param {string} s */
export const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

/**
 * Translate ?sort=-price into an orderBy, allowing only known columns.
 * @param {string | undefined} sort
 * @param {Record<string, string>} allowed  public name → SQL column
 * @param {[string, 'asc'|'desc']} fallback
 * @returns {[string, 'asc'|'desc']}
 */
export function sortSpec(sort, allowed, fallback) {
  if (!sort) return fallback;
  const desc = sort.startsWith('-');
  const col = allowed[desc ? sort.slice(1) : sort];
  return col ? [col, desc ? 'desc' : 'asc'] : fallback;
}
