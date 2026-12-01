import knexFactory from 'knex';

/** Migrate the dedicated test database from scratch once per run. */
export async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'postgres://tcs:tcs@localhost:5432/tcs_test';
  // Guard: this wipes the schema, so refuse anything that isn't clearly a test database.
  if (!/_test(\?|$)/.test(url)) throw new Error(`Refusing to reset non-test database: ${url}`);
  const { knexConfig } = await import('../src/db/knex.js');
  const db = knexFactory({ ...knexConfig, connection: url });
  await db.raw('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await db.migrate.latest();
  await db.destroy();
}
