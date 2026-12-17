// `pnpm dev:local`: run the whole platform with no Docker. Starts a real Postgres from the
// `embedded-postgres` package (data in .local/pg), migrates and seeds it on first run, then starts the API + web.
// Email is not sent locally; the worker logs delivery failures and carries on.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const root = resolve(import.meta.dirname, '..');
const dataDir = resolve(root, '.local/pg');
const port = Number(process.env.LOCAL_PG_PORT ?? 54329);
const fresh = !existsSync(resolve(dataDir, 'PG_VERSION'));

const pg = new EmbeddedPostgres({ databaseDir: dataDir, user: 'tcs', password: 'tcs', port, persistent: true, onLog: () => {}, onError: console.error });
if (fresh) await pg.initialise();
await pg.start();
for (const name of ['tcs', 'tcs_test']) {
  try { await pg.createDatabase(name); } catch { /* already exists */ }
}

const url = (/** @type {string} */ db) => `postgres://tcs:tcs@localhost:${port}/${db}`;
const env = { ...process.env, DATABASE_URL: url('tcs'), TEST_DATABASE_URL: url('tcs_test') };
const run = (/** @type {string[]} */ args) => new Promise((ok, fail) => {
  const p = spawn('pnpm', args, { cwd: root, env, stdio: 'inherit', shell: true });
  p.on('exit', (code) => (code ? fail(new Error(`pnpm ${args.join(' ')} exited ${code}`)) : ok(undefined)));
});

let dev;
const stop = async () => { dev?.kill(); await pg.stop().catch(() => {}); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

try {
  await run(['db:migrate']);
  if (fresh) { await run(['db:seed']); await run(['db:seed:content']); }
  console.log(`\nPostgres on :${port} (data in .local/pg). Web http://localhost:5173, API http://localhost:4000\n`);
  dev = spawn('pnpm', ['dev'], { cwd: root, env, stdio: 'inherit', shell: true });
  dev.on('exit', stop);
} catch (e) {
  console.error(e);
  await pg.stop().catch(() => {});
  process.exit(1);
}
