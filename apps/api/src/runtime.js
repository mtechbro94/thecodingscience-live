import { createServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { databaseUrl, env } from './config/env.js';
import { smtpMailer } from './services/mailer.js';
import { startQueue } from './services/queue.js';
import { db } from './db/knex.js';
import { pgPool } from './db/pool.js';
import { logger } from './lib/logger.js';
import { createApp } from './app.js';
import { attachRealtime } from './realtime.js';
import { classesService } from './modules/classes/service.js';

/**
 * Start the API: pg-boss mail queue, Express app, Socket.IO on the same HTTP server.
 * `wrap` lets a host put the API inside a larger app (see hostinger.js); by default the API is served alone.
 * @param {{ port: number, wrap?: (api: import('express').Express) => import('node:http').RequestListener }} opts
 */
export async function startServer({ port, wrap }) {
  // Mail is queued on pg-boss; the worker runs in-process unless WORKER=separate (then run src/worker.js).
  const queue = await startQueue({ connectionString: databaseUrl, mailer: smtpMailer(), work: env.WORKER !== 'separate',
    onReminderTick: (mailer) => classesService(db).sendClassReminders(mailer) });
  const app = createApp({ db, pool: pgPool, mailer: queue.mailer });
  const httpServer = createServer(wrap ? wrap(app) : app);

  // Socket.IO shares the HTTP server; the handshake is authenticated with the session cookie.
  const io = new SocketServer(httpServer, { cors: { origin: env.WEB_ORIGIN, credentials: true } });
  attachRealtime(io, { db, pool: pgPool });

  httpServer.listen(port, () => logger.info(`Listening on port ${port} (${env.API_ORIGIN})`));

  /** @param {string} signal */
  async function shutdown(signal) {
    logger.info(`${signal} received, shutting down`);
    io.close();
    await queue.stop();
    httpServer.close();
    await Promise.allSettled([db.destroy(), pgPool.end()]);
    process.exit(0);
  }
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  return { io };
}
