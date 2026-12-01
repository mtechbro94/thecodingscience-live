/**
 * Append to audit_log. Every admin mutation and every login goes through here.
 * @param {import('knex').Knex} db
 * @param {{ actorId?: number | null, action: string, entity: string, entityId?: number | null, diff?: unknown }} e
 */
export async function audit(db, e) {
  await db('audit_log').insert({
    actor_id: e.actorId ?? null,
    action: e.action,
    entity: e.entity,
    entity_id: e.entityId ?? null,
    diff: e.diff === undefined ? null : JSON.stringify(e.diff),
  });
}
