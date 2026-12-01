import { EventEmitter } from 'node:events';

/**
 * In-process event bus. Services publish domain events here after their transaction commits;
 * the Socket.IO layer (server.js) relays them to rooms user:{id}, role:admin and course:{id}.
 * @typedef {{ name: string, rooms: string[], payload: Record<string, unknown> }} DomainEvent
 */
export const bus = new EventEmitter();
bus.setMaxListeners(50);

/** @param {string} name @param {string[]} rooms @param {Record<string, unknown>} [payload] */
export function publish(name, rooms, payload = {}) {
  /** @type {DomainEvent} */
  const event = { name, rooms, payload };
  bus.emit('event', event);
}

/**
 * Store an in-app notification for each user and push it live.
 * @param {import('knex').Knex} db
 * @param {number[]} userIds
 * @param {string} type
 * @param {Record<string, unknown>} payload
 */
export async function notify(db, userIds, type, payload) {
  const ids = [...new Set(userIds)];
  if (!ids.length) return;
  const rows = await db('notifications')
    .insert(ids.map((user_id) => ({ user_id, type, payload: JSON.stringify(payload) })))
    .returning(['id', 'user_id', 'created_at']);
  for (const row of rows) publish('notification.new', [`user:${row.user_id}`], { id: row.id, type, ...payload, createdAt: row.created_at });
}
