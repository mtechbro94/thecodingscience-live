import { LEAD_OPEN_STAGES, LEAD_STAGES } from '@tcs/shared';
import { AppError, notFound } from '../../middleware/errors.js';
import { paginate } from '../../lib/paginate.js';
import { publish } from '../../lib/events.js';

const OPEN = /** @type {readonly string[]} */ (LEAD_OPEN_STAGES);
/** End of today in IST: follow-ups up to then count as due. @param {import('knex').Knex} db */
const DUE = (db) => db.raw("(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '1 day') AT TIME ZONE 'Asia/Kolkata'");

/**
 * Demo-lead pipeline. Leads come from the demo-class form or are added by admins, move through
 * LEAD_STAGES with a timeline in lead_activities, and close as enrolled (also automatic when the
 * same email pays for the course) or lost (with a reason).
 * @param {import('knex').Knex} db
 */
export function leadsService(db) {
  /** @param {import('knex').Knex | import('knex').Knex.Transaction} q @param {{ leadId: number, actorId?: number | null, kind: string, body?: string | null, from?: string | null, to?: string | null }} a */
  const activity = (q, a) => q('lead_activities').insert({ lead_id: a.leadId, actor_id: a.actorId ?? null, kind: a.kind, body: a.body ?? null, from_stage: a.from ?? null, to_stage: a.to ?? null });

  const listColumns = (/** @type {import('knex').Knex.QueryBuilder} */ q) => q.select(
    'l.id', 'l.name', 'l.email', 'l.phone', 'l.source', 'l.stage', 'l.course_id', 'l.preferred_time', 'l.demo_at', 'l.follow_up_at',
    'l.assigned_to', 'l.stage_changed_at', 'l.created_at', 'l.updated_at', 'c.title as course_title', 'a.name as assigned_name',
    db.raw(`(l.follow_up_at IS NOT NULL AND l.follow_up_at < ? AND l.stage = ANY(?)) as follow_up_due`, [DUE(db), /** @type {any} */ ([...OPEN])]),
  );
  const base = () => db('leads as l').leftJoin('courses as c', 'c.id', 'l.course_id').leftJoin('users as a', 'a.id', 'l.assigned_to');

  return {
    /**
     * Demo-class form → new lead. A repeat request from an open lead for the same course is added
     * to that lead's timeline instead of creating a duplicate.
     * @param {{ courseId: number, courseTitle: string, name: string, email: string, phone: string, preferredTime?: string | null, message?: string | null }} d
     */
    async fromDemoRequest(d) {
      return db.transaction(async (trx) => {
        const open = await trx('leads').where({ email: d.email, course_id: d.courseId }).whereIn('stage', OPEN).first('id');
        if (open) {
          await activity(trx, { leadId: open.id, kind: 'note', body: `Asked for a demo again${d.preferredTime ? ` (prefers ${d.preferredTime})` : ''}${d.message ? `: ${d.message}` : ''}` });
          return { id: open.id, repeat: true };
        }
        const [lead] = await trx('leads').insert({
          source: 'demo_form', course_id: d.courseId, name: d.name, email: d.email, phone: d.phone,
          preferred_time: d.preferredTime || null, message: d.message || null,
        }).returning(['id']);
        await activity(trx, { leadId: lead.id, kind: 'created', body: `Free demo class request: ${d.courseTitle}` });
        return { id: lead.id, repeat: false };
      });
    },

    /** @param {{ stage?: string, open?: boolean, courseId?: number, q?: string, due?: boolean, mine?: number, page: number, limit: number }} f */
    async list(f) {
      const q = base();
      if (f.stage) q.where('l.stage', f.stage);
      if (f.open) q.whereIn('l.stage', OPEN);
      if (f.courseId) q.where('l.course_id', f.courseId);
      if (f.mine) q.where('l.assigned_to', f.mine);
      if (f.due) q.whereIn('l.stage', OPEN).whereNotNull('l.follow_up_at').where('l.follow_up_at', '<', DUE(db));
      if (f.q) {
        const term = `%${f.q}%`;
        q.where((w) => w.whereILike('l.name', term).orWhereILike('l.email', term).orWhereILike('l.phone', term));
      }
      // Due follow-ups first when filtering by them; otherwise newest first.
      const page = await paginate(q, f, (s) => listColumns(s).orderBy(f.due ? [{ column: 'l.follow_up_at', order: 'asc' }] : [{ column: 'l.created_at', order: 'desc' }]));
      const rows = /** @type {{ stage: string, n: string | number }[]} */ (await db('leads').select('stage').count({ n: '*' }).groupBy('stage'));
      const [{ due }] = await db('leads').whereIn('stage', OPEN).whereNotNull('follow_up_at').where('follow_up_at', '<', DUE(db)).count({ due: '*' });
      const counts = Object.fromEntries(LEAD_STAGES.map((s) => [s, 0]));
      for (const r of rows) counts[r.stage] = Number(r.n);
      return { data: page.data, meta: { ...page.meta, counts: { ...counts, due: Number(due) } } };
    },

    /** @param {number} id */
    async get(id) {
      const lead = await listColumns(base()).select('l.message', 'l.lost_reason', 'l.user_id', 'l.enrolled_at').where('l.id', id).first();
      if (!lead) throw notFound('Lead');
      const activities = await db('lead_activities as x').leftJoin('users as u', 'u.id', 'x.actor_id').where('x.lead_id', id)
        .orderBy('x.created_at', 'desc').orderBy('x.id', 'desc').select('x.id', 'x.kind', 'x.body', 'x.from_stage', 'x.to_stage', 'x.created_at', 'u.name as actor_name');
      return { ...lead, activities };
    },

    /** @param {number} actorId @param {any} b */
    async create(actorId, b) {
      return db.transaction(async (trx) => {
        const [lead] = await trx('leads').insert({
          source: b.source, course_id: b.courseId ?? null, name: b.name, email: b.email, phone: b.phone,
          preferred_time: b.preferredTime, message: b.message, assigned_to: actorId,
        }).returning(['id']);
        await activity(trx, { leadId: lead.id, actorId, kind: 'created', body: `Added by hand (${b.source.replace('_', ' ')})` });
        return lead.id;
      });
    },

    /**
     * Apply only the fields the client sent (a PATCH must not clear the others).
     * @param {number} actorId @param {number} id @param {Record<string, any>} b parsed body @param {string[]} sent keys present in the request
     */
    async update(actorId, id, b, sent) {
      return db.transaction(async (trx) => {
        const lead = await trx('leads').where({ id }).forUpdate().first();
        if (!lead) throw notFound('Lead');
        /** @type {Record<string, unknown>} */
        const row = {};
        const map = /** @type {const} */ ([['demoAt', 'demo_at'], ['followUpAt', 'follow_up_at'], ['assignedTo', 'assigned_to'], ['courseId', 'course_id'], ['lostReason', 'lost_reason']]);
        for (const [k, col] of map) if (sent.includes(k)) row[col] = b[k] ?? null;

        if (row.assigned_to) {
          const staff = await trx('users').where({ id: row.assigned_to, role: 'admin' }).first('id');
          if (!staff) throw new AppError('validation_failed', 'Pick an admin', { assignedTo: ['Pick an admin'] });
        }
        if (row.course_id && !(await trx('courses').where({ id: row.course_id }).first('id'))) {
          throw new AppError('validation_failed', 'Pick a course', { courseId: ['Pick a course'] });
        }

        const to = sent.includes('stage') ? b.stage : undefined;
        if (to && to !== lead.stage) {
          if (to === 'lost' && !(row.lost_reason ?? lead.lost_reason)) {
            throw new AppError('validation_failed', 'Say why the lead was lost', { lostReason: ['Say why the lead was lost'] });
          }
          row.stage = to;
          row.stage_changed_at = trx.fn.now();
          if (to === 'enrolled') row.enrolled_at = trx.fn.now();
          if (to === 'demo_scheduled' && !(row.demo_at ?? lead.demo_at)) {
            throw new AppError('validation_failed', 'Set the demo date and time', { demoAt: ['Set the demo date and time'] });
          }
          // Reopening clears the closing details.
          if (OPEN.includes(to)) Object.assign(row, { lost_reason: sent.includes('lostReason') ? row.lost_reason : null, enrolled_at: null });
          await activity(trx, { leadId: id, actorId, kind: 'stage', from: lead.stage, to, body: to === 'lost' ? /** @type {string} */ (row.lost_reason ?? lead.lost_reason) : null });
        } else if (Object.keys(row).length) {
          const what = Object.keys(row).map((c) => c.replace(/_at$|_id$|_to$/, '').replace('_', ' ')).join(', ');
          await activity(trx, { leadId: id, actorId, kind: 'update', body: `Updated ${what}` });
        }
        if (Object.keys(row).length) await trx('leads').where({ id }).update(row);
        return { from: lead.stage, to: row.stage ?? lead.stage };
      });
    },

    /** @param {number} actorId @param {number} id @param {string} body */
    async addNote(actorId, id, body) {
      if (!(await db('leads').where({ id }).first('id'))) throw notFound('Lead');
      await activity(db, { leadId: id, actorId, kind: 'note', body });
    },

    /**
     * Called inside the paid-order transaction: open (or lost) leads with the buyer's email for one of
     * the bought courses, or with no course yet, close as enrolled.
     * @param {import('knex').Knex.Transaction} trx @param {{ userId: number, email: string, courseIds: number[] }} p
     */
    async markEnrolled(trx, p) {
      const leads = await trx('leads').where('email', p.email).whereNot('stage', 'enrolled')
        .where((w) => w.whereIn('course_id', p.courseIds).orWhereNull('course_id')).select('id', 'stage');
      for (const l of leads) {
        await trx('leads').where({ id: l.id }).update({ stage: 'enrolled', enrolled_at: trx.fn.now(), stage_changed_at: trx.fn.now(), user_id: p.userId });
        await activity(trx, { leadId: l.id, kind: 'stage', from: l.stage, to: 'enrolled', body: 'Paid for the course' });
      }
      return leads.length;
    },

    /** Tell admins live. @param {string} name @param {number} id @param {Record<string, unknown>} [extra] */
    announce: (name, id, extra = {}) => publish(name, ['role:admin'], { id, ...extra }),
  };
}
