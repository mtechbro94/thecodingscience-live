import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { db } from '../db/knex.js';
import { env } from '../config/env.js';
import { storageFromEnv } from '../services/storageFromEnv.js';
import { importLegacy } from './legacy.js';

/**
 * Import the live MySQL data into Postgres.
 *
 *   LEGACY_MYSQL_URL=mysql://user:pass@host:3306/thecodin_db pnpm --filter @tcs/api db:import-legacy -- [--dry-run] [--reset] [--images ../../legacy/images]
 *
 * --dry-run  read everything and print the report, then roll back
 * --reset    clear previously imported catalog/commerce/content data first (users are kept and matched by email)
 * --images   folder with the old site's images (legacy/images); copied into local storage as media rows
 * --files    folder the old résumé paths are relative to; PDFs are copied as private media
 */
const args = process.argv.slice(2);
const flag = (/** @type {string} */ f) => args.includes(f);
const imagesArg = args[args.indexOf('--images') + 1];
const filesArg = args[args.indexOf('--files') + 1];
const url = process.env.LEGACY_MYSQL_URL;
if (!url) {
  console.error('Set LEGACY_MYSQL_URL, e.g. mysql://thecodin_user:secret@localhost:3306/thecodin_db');
  process.exit(1);
}

const conn = await mysql.createConnection({ uri: url, dateStrings: true, charset: 'utf8mb4' });
const source = {
  async tables() {
    const [rows] = await conn.query('SHOW TABLES');
    return new Set(/** @type {any[]} */ (rows).map((r) => String(Object.values(r)[0])));
  },
  async rows(/** @type {string} */ table) {
    const [rows] = await conn.query(`SELECT * FROM \`${table.replace(/`/g, '')}\` ORDER BY 1`);
    return /** @type {any[]} */ (rows);
  },
};

let images = null;
if (args.includes('--images') && imagesArg) {
  if (env.STORAGE_DRIVER !== 'local') {
    console.error('--images copies into local storage. With R2, upload legacy/images to public/legacy/ in the bucket first, then run without --images.');
    process.exit(1);
  }
  const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const storage = storageFromEnv();
  images = { dir: path.resolve(imagesArg), uploadDir: path.resolve(apiRoot, env.UPLOAD_DIR), publicUrl: storage.publicUrl };
}

let files = null;
if (args.includes('--files') && filesArg) {
  if (env.STORAGE_DRIVER !== 'local') {
    console.error('--files copies into local storage. With R2, upload the résumés to private/legacy/resume/ first.');
    process.exit(1);
  }
  const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  files = { dir: path.resolve(filesArg), uploadDir: path.resolve(apiRoot, env.UPLOAD_DIR) };
}

try {
  const report = await importLegacy({ source, db, reset: flag('--reset'), dryRun: flag('--dry-run'), images, files, log: (m) => console.log(m) });
  console.log(`\n${flag('--dry-run') ? 'Dry run (nothing written)' : 'Imported'}:`);
  for (const [k, v] of Object.entries(report.counts)) console.log(`  ${k.padEnd(26)} ${v}`);
  if (Object.keys(report.skipped).length) {
    console.log('\nSkipped:');
    for (const [k, v] of Object.entries(report.skipped)) console.log(`  ${k.padEnd(48)} ${v}`);
  }
  if (report.warnings.length) {
    console.log(`\nWarnings (${report.warnings.length}):`);
    for (const w of report.warnings) console.log(`  - ${w}`);
  }
} catch (err) {
  console.error(`\nImport failed, nothing was written: ${/** @type {Error} */ (err).message}`);
  process.exitCode = 1;
} finally {
  await conn.end();
  await db.destroy();
}
