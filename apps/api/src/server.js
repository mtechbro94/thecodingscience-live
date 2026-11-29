import { createServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { env } from './config/env.js';
import { db } from './db/knex.js';
import { pgPool } from './db/pool.js';
import { logger } from './lib/logger.js';
import { createApp } from './app.js';
import { attachRealtime } from './realtime.js';

const app = createApp({ db, pool: pgPool });
const httpServer = createServer(app);

// Socket.IO shares the HTTP server; the handshake is authenticated with the session cookie.
export const io = new SocketServer(httpServer, { cors: { origin: env.WEB_ORIGIN, credentials: true } });
attachRealtime(io, { db, pool: pgPool });

httpServer.listen(env.API_PORT, () => logger.info(`API listening on ${env.API_ORIGIN} (port ${env.API_PORT})`));

/** @param {string} signal */
async function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  io.close();
  httpServer.close();
  await Promise.allSettled([db.destroy(), pgPool.end()]);
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
