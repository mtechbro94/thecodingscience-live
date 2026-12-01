import { fileURLToPath } from 'node:url';
import knexFactory from 'knex';
import pg from 'pg';
import { databaseUrl } from '../config/env.js';

// bigint ids and counts come back as JS numbers (safe well below 2^53); money is integer paise.
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));

const root = (p) => fileURLToPath(new URL(`../../../../${p}`, import.meta.url));

/** @type {import('knex').Knex.Config} */
export const knexConfig = {
  client: 'pg',
  connection: databaseUrl,
  pool: { min: 0, max: 10 },
  migrations: { directory: root('db/migrations'), tableName: 'knex_migrations', loadExtensions: ['.js'] },
  seeds: { directory: root('db/seeds'), loadExtensions: ['.js'] },
};

export const db = knexFactory(knexConfig);

/**
 * Run fn inside a transaction; services call this so multi-table writes commit together.
 * @template T
 * @param {(trx: import('knex').Knex.Transaction) => Promise<T>} fn
 * @returns {Promise<T>}
 */
export function tx(fn) {
  return db.transaction(fn);
}
