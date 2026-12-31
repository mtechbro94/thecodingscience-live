/**
 * Update individual course fees across all 3 levels:
 *   - Beginner (ae-*):     ₹999 (MRP ₹3,999)
 *   - Intermediate (ai-*): ₹1,999 (MRP ₹5,999)
 *   - Advanced (aa-*):     ₹4,999 (MRP ₹9,999)
 */

const COURSE_PRICES_BY_PREFIX = [
  { prefix: 'ae-', price: 999, original: 3999 },
  { prefix: 'ai-', price: 1999, original: 5999 },
  { prefix: 'aa-', price: 4999, original: 9999 },
];

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  for (const tier of COURSE_PRICES_BY_PREFIX) {
    await knex('courses')
      .where('slug', 'like', `${tier.prefix}%`)
      .update({
        price_paise: tier.price * 100,
        original_price_paise: tier.original * 100,
      });
  }
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: course pricing remains admin-configurable.
}
