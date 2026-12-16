import { db } from './knex.js';
import { adminFromEnv, ensureAdmin } from './createAdmin.js';
import { seedContent } from './seedContent.js';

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
    console.log(`Ran seeds: ${(await seedContent(db)).join(', ')}`);
  } else if (cmd === 'create-admin') {
    const { email } = adminFromEnv();
    try {
      const result = await ensureAdmin(db, adminFromEnv());
      console.log(result === 'created' ? `Created admin ${email}` : `Admin ${email} already exists; left unchanged`);
    } catch (e) {
      console.error(`create-admin: ${e instanceof Error ? e.message : e}`);
      process.exitCode = 1;
    }
  } else {
    console.error('Usage: cli.js migrate|rollback|seed|seed-content|create-admin');
    process.exitCode = 1;
  }
} finally {
  await db.destroy();
}
