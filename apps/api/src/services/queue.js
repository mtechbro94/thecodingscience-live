import PgBoss from 'pg-boss';
import { logger } from '../lib/logger.js';

export const EMAIL_QUEUE = 'email';

/**
 * Background jobs on pg-boss (Postgres, so no Redis). Email goes through a queue with retries and
 * exponential backoff, so a slow or failing SMTP provider never blocks a request.
 * @param {{ connectionString: string, mailer: import('./mailer.js').Mailer, work?: boolean }} opts
 *   work: also run the worker in this process (default for a single-box deploy; set WORKER=separate to run src/worker.js instead)
 */
export async function startQueue({ connectionString, mailer, work = true }) {
  const boss = new PgBoss({ connectionString, schema: 'pgboss' });
  boss.on('error', (err) => logger.error({ err }, 'pg-boss error'));
  await boss.start();
  await boss.createQueue(EMAIL_QUEUE, { name: EMAIL_QUEUE, retryLimit: 5, retryDelay: 30, retryBackoff: true, expireInSeconds: 120 });

  if (work) {
    await boss.work(EMAIL_QUEUE, { batchSize: 5 }, async (jobs) => {
      for (const job of jobs) {
        await mailer.send(/** @type {import('./mailer.js').Mail} */ (job.data));
        logger.info({ jobId: job.id, to: /** @type {any} */ (job.data).to }, 'email sent');
      }
    });
  }

  /** @type {import('./mailer.js').Mailer} */
  const queuedMailer = {
    async send(mail) {
      await boss.send(EMAIL_QUEUE, mail);
    },
  };
  return { boss, mailer: queuedMailer, stop: () => boss.stop({ graceful: true, timeout: 10_000 }) };
}
