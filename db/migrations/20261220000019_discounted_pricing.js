/**
 * One-time pricing update for the three AI programmes and 18 courses with high-discount tiers:
 *   - AI Explorers (Beginner):   ₹14,999 (MRP ₹30,000) · Courses ₹2,999 (MRP ₹5,000)
 *   - AI Innovators (Intermediate): ₹24,999 (MRP ₹50,000) · Courses ₹4,999 (MRP ₹8,499)
 *   - AI Architects (Advanced):  ₹34,999 (MRP ₹70,000) · Courses ₹6,999 (MRP ₹11,999)
 *
 * Runs once via Knex migrations so future admin edits in Admin -> Courses / Career Tracks remain preserved.
 */

const TRACK_PRICES = [
  { slug: 'ai-explorers', price: 14999, original: 30000 },
  { slug: 'ai-innovators', price: 24999, original: 50000 },
  { slug: 'ai-architects', price: 34999, original: 70000 },
];

const COURSE_PRICES_BY_PREFIX = [
  { prefix: 'ae-', price: 2999, original: 5000 },
  { prefix: 'ai-', price: 4999, original: 8499 },
  { prefix: 'aa-', price: 6999, original: 11999 },
];

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  for (const t of TRACK_PRICES) {
    await knex('career_tracks')
      .where({ slug: t.slug })
      .update({
        price_paise: t.price * 100,
        original_price_paise: t.original * 100,
      });
  }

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
  // No-op: pricing adjustments remain admin-configurable.
}
