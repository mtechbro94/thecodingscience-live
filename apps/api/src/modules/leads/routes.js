import { Router } from 'express';
import { z } from 'zod';
import { idParam, LEAD_STAGES, leadCreateSchema, leadNoteSchema, leadPatchSchema, listQuery } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { handle } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { leadsService } from './service.js';

const leadsQuery = listQuery.extend({
  stage: z.enum(LEAD_STAGES).optional(),
  courseId: z.coerce.number().int().positive().optional(),
  due: z.enum(['1']).optional(),
  open: z.enum(['1']).optional(),
  mine: z.enum(['1']).optional(),
});

/** Admin demo-lead pipeline: /admin/leads. @param {{ db: import('knex').Knex }} deps */
export function leadRoutes({ db }) {
  const r = Router();
  const svc = leadsService(db);
  r.use('/admin/leads', requireRole('admin'));

  r.get('/admin/leads', validate('query', leadsQuery), handle(async (_req, res) => {
    const f = res.locals.query;
    return svc.list({ ...f, due: f.due === '1', open: f.open === '1', mine: f.mine === '1' ? res.locals.user.id : undefined });
  }));

  r.get('/admin/leads/:id', validate('params', idParam), handle(async (_req, res) => ({ data: await svc.get(res.locals.params.id) })));

  r.post('/admin/leads', validate('body', leadCreateSchema), handle(async (_req, res) => {
    const id = await svc.create(res.locals.user.id, res.locals.body);
    await audit(db, { actorId: res.locals.user.id, action: 'leads.create', entity: 'leads', entityId: id });
    svc.announce('lead.updated', id);
    res.status(201);
    return { data: await svc.get(id) };
  }));

  r.patch('/admin/leads/:id', validate('params', idParam), validate('body', leadPatchSchema), handle(async (req, res) => {
    const id = res.locals.params.id;
    const sent = Object.keys(req.body ?? {});
    const move = await svc.update(res.locals.user.id, id, res.locals.body, sent);
    await audit(db, { actorId: res.locals.user.id, action: 'leads.update', entity: 'leads', entityId: id, diff: { fields: sent, ...move } });
    svc.announce('lead.updated', id);
    return { data: await svc.get(id) };
  }));

  r.post('/admin/leads/:id/notes', validate('params', idParam), validate('body', leadNoteSchema), handle(async (_req, res) => {
    const id = res.locals.params.id;
    await svc.addNote(res.locals.user.id, id, res.locals.body.body);
    await audit(db, { actorId: res.locals.user.id, action: 'leads.note', entity: 'leads', entityId: id });
    svc.announce('lead.updated', id);
    res.status(201);
    return { data: await svc.get(id) };
  }));

  return r;
}
