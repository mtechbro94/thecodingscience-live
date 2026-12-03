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
  } else if (cmd === 'seed-content') {
    // Production-safe: the AI programmes, their courses, team, contact defaults and trainer openings.
    for (const specific of ['02_programmes.js', '03_team.js', '04_site_defaults.js']) {
      const [files] = await db.seed.run({ specific });
      console.log(`Ran seeds: ${files.join(', ')}`);
    }
  } else {
    console.error('Usage: cli.js migrate|rollback|seed|seed-content');
    process.exitCode = 1;
  }
} finally {
  await db.destroy();
}
