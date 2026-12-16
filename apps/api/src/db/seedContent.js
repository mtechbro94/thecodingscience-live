/** Production-safe content seeds: AI programmes and courses, team, contact defaults, trainer openings. Idempotent. */
const CONTENT_SEEDS = ['02_programmes.js', '03_team.js', '04_site_defaults.js'];

/** @param {import('knex').Knex} db @returns {Promise<string[]>} the seed files that ran */
export async function seedContent(db) {
  const ran = [];
  for (const specific of CONTENT_SEEDS) ran.push(...(await db.seed.run({ specific }))[0]);
  return ran;
}
