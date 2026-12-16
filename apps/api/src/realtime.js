import { bus } from './lib/events.js';
import { logger } from './lib/logger.js';
import { sessionMiddleware } from './middleware/session.js';

/**
 * Socket.IO on the API server (architecture §6 "Real-time"). The handshake reuses the session
 * cookie; each socket joins user:{id}, role:{role} and course:{id} rooms. Services publish to the
 * in-process bus after commit and this relays each event to its rooms.
 * @param {import('socket.io').Server} io
 * @param {{ db: import('knex').Knex, pool: import('pg').Pool }} deps
 */
export function attachRealtime(io, { db, pool }) {
  const session = sessionMiddleware(pool);
  // Run express-session on the handshake request so socket.request.session is populated.
  io.engine.use(/** @type {any} */ (session));

  io.use(async (socket, next) => {
    const sess = /** @type {any} */ (socket.request).session;
    const userId = sess?.userId;
    if (!userId) return next(new Error('unauthenticated'));
    const user = await db('users').where({ id: userId }).first('id', 'role', 'status').catch(() => null);
    if (!user || user.status !== 'active' || user.role !== sess.role) return next(new Error('unauthenticated'));
    socket.data.user = user;
    next();
  });

  io.on('connection', async (socket) => {
    try {
      const user = socket.data.user;
      const rooms = [`user:${user.id}`, `role:${user.role}`];
      if (user.role === 'student') {
        const ids = await db('enrollments').where({ user_id: user.id, status: 'active' }).pluck('course_id');
        rooms.push(...ids.map((id) => `course:${id}`));
      } else if (user.role === 'trainer') {
        const ids = await db('courses').where({ trainer_id: user.id }).pluck('id');
        rooms.push(...ids.map((id) => `course:${id}`));
      }
      await socket.join(rooms);
      socket.emit('ready', { rooms: rooms.length });
    } catch (err) {
      logger.error({ err }, 'realtime connection setup failed');
      socket.disconnect(true);
    }
  });

  /** @param {import('./lib/events.js').DomainEvent} event */
  const relay = (event) => {
    // A newly granted enrollment joins that user's open sockets to the course room.
    if (event.name === 'enrollment.activated' && event.payload.userId && event.payload.courseIds) {
      for (const courseId of /** @type {number[]} */ (event.payload.courseIds)) io.in(`user:${event.payload.userId}`).socketsJoin(`course:${courseId}`);
    }
    if (event.rooms.length) io.to(event.rooms).emit(event.name, event.payload);
  };
  bus.on('event', relay);
  logger.info('realtime attached');
  return () => bus.off('event', relay);
}
