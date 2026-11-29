import { Router } from 'express';
import { z } from 'zod';
import { INTERNSHIP_CATEGORIES, internshipApplicationSchema, trainerApplicationSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { limiter } from '../../middleware/rateLimit.js';
import { handle } from '../../lib/http.js';
import { publish } from '../../lib/events.js';

const idParam = z.object({ id: z.coerce.number().int().positive() });
const blankToNull = (/** @type {unknown} */ v) => (v === '' || v === undefined ? null : v);

/** Internships, trainer openings and the public application forms. @param {{ db: import('knex').Knex }} deps */
export function careersRoutes({ db }) {
  const r = Router();
  const formLimit = limiter(db, 'apply', { windowMs: 60 * 60_000, limit: 5 });

  r.get('/internships', validate('query', z.object({ category: z.enum(INTERNSHIP_CATEGORIES).optional() })), handle(async (_req, res) => {
    const q = db('internships').where({ is_active: true }).orderBy('created_at', 'desc')
      .select('id', 'title', 'description', 'duration', 'skills', 'category', 'external_form_url');
    if (res.locals.query.category) q.where({ category: res.locals.query.category });
    return { data: await q };
  }));

  r.get('/careers/positions', handle(async () => ({
    data: await db('trainer_positions').where({ is_active: true }).orderBy('created_at', 'desc')
      .select('id', 'title', 'description', 'expertise_required', 'min_experience', 'location', 'employment_type', 'stipend_info', 'application_url'),
  })));

  r.post('/internships/:id/applications', formLimit, validate('params', idParam), validate('body', internshipApplicationSchema), handle(async (req, res) => {
    const internship = await db('internships').where({ id: res.locals.params.id, is_active: true }).first('id');
    if (!internship) throw notFound('Internship');
    const b = res.locals.body;
    const [row] = await db('internship_applications').insert({
      internship_id: internship.id, user_id: req.session?.userId ?? null,
      name: b.name, email: b.email, phone: blankToNull(b.phone), college: blankToNull(b.college), year: blankToNull(b.year),
      skills: blankToNull(b.skills), github: blankToNull(b.github), linkedin: blankToNull(b.linkedin), cover_letter: blankToNull(b.coverLetter),
    }).returning('id');
    publish('application.new', ['role:admin'], { kind: 'internship', id: row.id, name: b.name });
    res.status(201);
    return { data: { id: row.id, message: 'Application received. We will get back to you by email.' } };
  }));

  r.post('/careers/positions/:id/applications', formLimit, validate('params', idParam), validate('body', trainerApplicationSchema), handle(async (_req, res) => {
    const position = await db('trainer_positions').where({ id: res.locals.params.id, is_active: true }).first('id');
    if (!position) throw notFound('Position');
    const b = res.locals.body;
    const [row] = await db('trainer_applications').insert({
      position_id: position.id, name: b.name, email: b.email, phone: blankToNull(b.phone),
      experience_years: b.experienceYears ?? null, education: blankToNull(b.education), expertise: blankToNull(b.expertise),
      portfolio_url: blankToNull(b.portfolioUrl),
    }).returning('id');
    publish('application.new', ['role:admin'], { kind: 'trainer', id: row.id, name: b.name });
    res.status(201);
    return { data: { id: row.id, message: 'Thanks for applying. Our team will review your profile.' } };
  }));

  return r;
}
