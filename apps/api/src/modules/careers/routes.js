import { Router } from 'express';
import { z } from 'zod';
import { INTERNSHIP_CATEGORIES, internshipApplicationSchema, trainerApplicationSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { limiter } from '../../middleware/rateLimit.js';
import { handle } from '../../lib/http.js';
import { publish } from '../../lib/events.js';
import { logger } from '../../lib/logger.js';
import { env } from '../../config/env.js';
import { adminAlertEmail, applicationReceivedEmail } from '../../emails/index.js';
import { assertMedia } from '../uploads/media.js';

const idParam = z.object({ id: z.coerce.number().int().positive() });
const blankToNull = (/** @type {unknown} */ v) => (v === '' || v === undefined ? null : v);

/** Internships, trainer openings and the public application forms. @param {{ db: import('knex').Knex, mailer: import('../../services/mailer.js').Mailer }} deps */
export function careersRoutes({ db, mailer }) {
  const r = Router();

  /** Confirmation to the applicant, plus an optional alert to the admin inbox. Never fails the request. @param {{ name: string, email: string }} b @param {string} title @param {string} kind */
  async function sendApplicationMails(b, title, kind) {
    await mailer.send({ to: b.email, ...applicationReceivedEmail({ name: b.name, title }) }).catch((err) => logger.warn({ err }, 'application email failed'));
    if (env.ADMIN_ALERT_EMAIL) {
      await mailer.send({ to: env.ADMIN_ALERT_EMAIL, ...adminAlertEmail({ title: `New ${kind} application: ${title}`, lines: [b.name, b.email], link: `${env.WEB_ORIGIN}/admin/inbox?tab=applications&kind=${kind}` }) }).catch(() => {});
    }
  }
  const formLimit = limiter(db, 'apply', { windowMs: 60 * 60_000, limit: 5 });

  r.get('/internships', validate('query', z.object({ category: z.enum(INTERNSHIP_CATEGORIES).optional() })), handle(async (req, res) => {
    const q = db('internships').where({ is_active: true }).orderBy('created_at', 'desc')
      .select('id', 'title', 'description', 'duration', 'skills', 'category', 'external_form_url');
    if (res.locals.query.category) q.where({ category: res.locals.query.category });
    return { data: await q };
  }));

  r.get('/workshops', handle(async () => ({
    data: await db('workshops as w')
      .where('w.is_active', true)
      .orderBy('w.sort_order', 'asc')
      .orderBy('w.created_at', 'desc')
      .select(
        'w.id', 'w.title', 'w.description', 'w.event_date', 'w.time_slot', 'w.mode', 'w.fee_label', 'w.registration_url',
        db.raw('(select url from media m where m.id = w.poster_media_id) as poster_url'),
      ),
  })));

  r.get('/careers/positions', handle(async (req) => ({
    data: await (db('trainer_positions').where({ is_active: true }).orderBy('created_at', 'desc')
      .select('id', 'title', 'description', 'expertise_required', 'min_experience', 'location', 'employment_type', 'stipend_info', 'application_url')),
  })));

  r.post('/internships/:id/applications', formLimit, validate('params', idParam), validate('body', internshipApplicationSchema), handle(async (req, res) => {
    const internship = await db('internships').where({ id: res.locals.params.id, is_active: true }).first('id', 'title');
    if (!internship) throw notFound('Internship');
    const b = res.locals.body;
    await assertMedia(db, b.resumeMediaId, 'resume', res.locals.user, 'resumeMediaId', req.session?.media);
    const [row] = await db('internship_applications').insert({
      internship_id: internship.id, user_id: req.session?.userId ?? null,
      name: b.name, email: b.email, phone: blankToNull(b.phone), college: blankToNull(b.college), year: blankToNull(b.year),
      skills: blankToNull(b.skills), github: blankToNull(b.github), linkedin: blankToNull(b.linkedin), cover_letter: blankToNull(b.coverLetter),
      resume_media_id: b.resumeMediaId ?? null,
    }).returning('id');
    publish('application.new', ['role:admin'], { kind: 'internship', id: row.id, name: b.name });
    await sendApplicationMails(b, internship.title ?? 'an internship', 'internship');
    res.status(201);
    return { data: { id: row.id, message: 'Application received. We will get back to you by email.' } };
  }));

  r.post('/careers/positions/:id/applications', formLimit, validate('params', idParam), validate('body', trainerApplicationSchema), handle(async (req, res) => {
    const position = await db('trainer_positions').where({ id: res.locals.params.id, is_active: true }).first('id', 'title');
    if (!position) throw notFound('Position');
    const b = res.locals.body;
    await assertMedia(db, b.resumeMediaId, 'resume', res.locals.user, 'resumeMediaId', req.session?.media);
    const [row] = await db('trainer_applications').insert({
      position_id: position.id, name: b.name, email: b.email, phone: blankToNull(b.phone),
      experience_years: b.experienceYears ?? null, education: blankToNull(b.education), expertise: blankToNull(b.expertise),
      portfolio_url: blankToNull(b.portfolioUrl), cover_letter: blankToNull(b.coverLetter),
      resume_media_id: b.resumeMediaId ?? null,
    }).returning('id');
    publish('application.new', ['role:admin'], { kind: 'trainer', id: row.id, name: b.name });
    await sendApplicationMails(b, position.title ?? 'a trainer role', 'trainer');
    res.status(201);
    return { data: { id: row.id, message: 'Thanks for applying. Our team will review your profile.' } };
  }));

  return r;
}
