import { db } from './knex.js';

const cmd = process.argv[2];
try {
  if (cmd === 'migrate') {
    const [batch, files] = await db.migrate.latest();
    console.log(files.length ? `Batch ${batch}: ${files.join(', ')}` : 'Already up to date');
  } else if (cmd === 'rollback') {
    const [batch, files] = await db.migrate.rollback();
    console.log(files.length ? `Rolled back batch ${batch}: ${files.join(', ')}` : 'Nothing to roll back');
  } else if (cmd === 'seed') {
    const [files] = await db.seed.run();
    console.log(`Ran seeds: ${files.join(', ')}`);
  } else if (cmd === 'seed-programmes') {
    // Production-safe: only the AI programmes and their courses, no demo accounts.
    const [files] = await db.seed.run({ specific: '02_programmes.js' });
    console.log(`Ran seeds: ${files.join(', ')}`);
  } else {
    console.error('Usage: cli.js migrate|rollback|seed|seed-programmes');
    process.exitCode = 1;
  }
} finally {
  await db.destroy();
}
