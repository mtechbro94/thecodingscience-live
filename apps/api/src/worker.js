import { databaseUrl } from './config/env.js';
import { logger } from './lib/logger.js';
import { smtpMailer } from './services/mailer.js';
import { startQueue } from './services/queue.js';

// Standalone job worker (architecture §11: a background worker next to the API).
const queue = await startQueue({ connectionString: databaseUrl, mailer: smtpMailer(), work: true });
logger.info('worker started');

/** @param {string} signal */
async function shutdown(signal) {
  logger.info(`${signal} received, stopping worker`);
  await queue.stop();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
