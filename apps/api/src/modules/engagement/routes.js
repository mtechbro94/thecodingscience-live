import { Router } from 'express';
import { z } from 'zod';
import { contactSchema, demoRequestSchema, LOCALES, newsletterSchema } from '@tcs/shared';
import { notFound } from '../../middleware/errors.js';
import { env } from '../../config/env.js';
import { validate } from '../../middleware/validate.js';
import { limiter } from '../../middleware/rateLimit.js';
import { cache, handle } from '../../lib/http.js';
import { hashToken, randomToken } from '../../lib/tokens.js';
import { leadsService } from '../leads/service.js';
import { catalogRepo } from '../catalog/repo.js';
import { publish } from '../../lib/events.js';
import { reqLocale, translate } from '../../lib/translate.js';
import { logger } from '../../lib/logger.js';
import { adminAlertEmail, newsletterConfirmEmail } from '../../emails/index.js';

/**
 * Contact form, newsletter (double opt-in), success stories, CMS content blocks.
 * @param {{ db: import('knex').Knex, mailer: import('../../services/mailer.js').Mailer }} deps
 */
export function engagementRoutes({ db, mailer }) {
  const r = Router();
  const formLimit = limiter(db, 'forms', { windowMs: 60 * 60_000, limit: 5 });

  r.post('/contact', formLimit, validate('body', contactSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    const [msg] = await db('contact_messages').insert({ name: b.name, email: b.email, phone: b.phone || null, subject: b.subject || null, message: b.message }).returning(['id']);
    publish('message.new', ['role:admin'], { id: msg.id, name: b.name, subject: b.subject || null });
    if (env.ADMIN_ALERT_EMAIL) {
      await mailer.send({ to: env.ADMIN_ALERT_EMAIL, ...adminAlertEmail({ title: `New message from ${b.name}`, lines: [b.email, b.subject || '(no subject)', b.message.slice(0, 500)], link: `${env.WEB_ORIGIN}/admin/inbox` }) })
        .catch((err) => logger.warn({ err }, 'admin alert email failed'));
    }
    res.status(201);
    return { data: { message: "Thanks for reaching out. We'll reply within one working day." } };
  }));

  r.post('/demo-requests', formLimit, validate('body', demoRequestSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    const course = await db('courses').where({ slug: b.courseSlug, status: 'published' }).first('id', 'title');
    if (!course) throw notFound('Course');
    const lead = await leadsService(db).fromDemoRequest({
      courseId: course.id, courseTitle: course.title, name: b.name, email: b.email, phone: b.phone, preferredTime: b.preferredTime, message: b.message,
    });
    publish(lead.repeat ? 'lead.updated' : 'lead.new', ['role:admin'], { id: lead.id, name: b.name, course: course.title });
    if (env.ADMIN_ALERT_EMAIL && !lead.repeat) {
      await mailer.send({ to: env.ADMIN_ALERT_EMAIL, ...adminAlertEmail({ title: `Demo class request: ${course.title}`, lines: [b.name, b.email, b.phone, b.preferredTime || 'Any time'], link: `${env.WEB_ORIGIN}/admin/leads/${lead.id}` }) })
        .catch((err) => logger.warn({ err }, 'admin alert email failed'));
    }
    res.status(201);
    return { data: { message: "Thanks! We'll call you within one working day to fix a time for your free demo class." } };
  }));

  r.post('/newsletter', formLimit, validate('body', newsletterSchema), handle(async (_req, res) => {
    const { email } = res.locals.body;
    const existing = await db('newsletter_subscribers').where('email', email).first();
    if (existing?.status !== 'confirmed') {
      const token = randomToken();
      await db('newsletter_subscribers')
        .insert({ email, status: 'pending', confirm_token: hashToken(token) })
        .onConflict('email').merge({ status: 'pending', confirm_token: hashToken(token), unsubscribed_at: null });
      const link = `${env.WEB_ORIGIN}/newsletter/confirm?token=${encodeURIComponent(token)}`;
      await mailer.send({ to: email, ...newsletterConfirmEmail({ link, locale: res.locals.user?.locale }) });
    }
    // Same answer either way, so the form can't be used to check who is subscribed.
    return { data: { message: 'Check your inbox to confirm your subscription.' } };
  }));

  r.post('/newsletter/confirm', validate('body', z.object({ token: z.string().min(20).max(200) })), handle(async (_req, res) => {
    const n = await db('newsletter_subscribers').where({ confirm_token: hashToken(res.locals.body.token) })
      .update({ status: 'confirmed', confirm_token: null, subscribed_at: db.fn.now() });
    return { data: { confirmed: n > 0 } };
  }));

  // The trainer team: name, primary specialization, expertise and a photo (user avatar or team photo, else static image).
  const teamQuery = () =>
    db('team_members as t')
      .leftJoin('users as u', 'u.id', 't.user_id')
      .leftJoin('trainer_profiles as tp', 'tp.user_id', 't.user_id')
      .where('t.is_active', true);

  r.get('/team', cache(60), handle(async () => ({
    data: await teamQuery().orderBy([{ column: 't.sort_order' }, { column: 't.id' }])
      .select(
        't.id',
        't.slug',
        db.raw('coalesce(u.name, t.name) as name'),
        db.raw("coalesce(nullif(tp.specialization, ''), nullif(t.specialization, ''), tp.expertise[1], t.expertise[1]) as specialization"),
        db.raw('case when t.user_id is not null and cardinality(tp.expertise) > 0 then tp.expertise else t.expertise end as expertise'),
        db.raw('coalesce((select url from media m where m.id = u.avatar_media_id), (select url from media m where m.id = t.photo_media_id), t.image_url) as photo_url'),
      ),
  })));

  // Public trainer profile page data by team slug, including courses taught when linked to a user account.
  const catalog = catalogRepo(db);
  r.get('/trainers/:slug', cache(60), validate('params', z.object({ slug: z.string().max(100) })), handle(async (_req, res) => {
    const member = await teamQuery()
      .where('t.slug', res.locals.params.slug)
      .first(
        't.id',
        't.slug',
        't.user_id',
        db.raw('coalesce(u.name, t.name) as name'),
        db.raw("coalesce(nullif(tp.specialization, ''), nullif(t.specialization, ''), tp.expertise[1], t.expertise[1]) as specialization"),
        db.raw('case when t.user_id is not null and cardinality(tp.expertise) > 0 then tp.expertise else t.expertise end as expertise'),
        db.raw('coalesce((select url from media m where m.id = u.avatar_media_id), (select url from media m where m.id = t.photo_media_id), t.image_url) as photo_url'),
        'tp.bio',
        'tp.education',
        'tp.experience_years',
      );
    if (!member) throw notFound('Trainer');
    const courses = member.user_id
      ? await catalog.courseCard(db('courses as c')).where({ 'c.trainer_id': member.user_id, 'c.status': 'published' }).orderBy([{ column: 'c.featured', order: 'desc' }, { column: 'c.title' }])
      : [];
    const { user_id: _uid, ...publicProfile } = member;
    return { data: { ...publicProfile, courses } };
  }));

  r.get('/stories', cache(600), handle(async (req) => ({
    data: await translate(db, 'story', await db('success_stories as s').where('s.is_active', true).orderBy([{ column: 's.sort_order' }, { column: 's.id' }])
      .select('s.id', 's.name', 's.title', 's.body', 's.rating', db.raw('(select url from media m where m.id = s.photo_media_id) as photo_url')), reqLocale(req)),
  })));

  // Every CMS block as one flat map keyed "page.key". The web app overlays it on its built-in text.
  r.get('/content', cache(120),
    validate('query', z.object({ locale: z.enum(LOCALES).default('en') })),
    handle(async (_req, res) => {
      const rows = await db('content_blocks').whereIn('locale', [...new Set(['en', res.locals.query.locale])]);
      /** @type {Record<string, unknown>} */
      const blocks = {};
      for (const row of rows.sort((a, b) => Number(a.locale !== 'en') - Number(b.locale !== 'en'))) blocks[`${row.page}.${row.key}`] = row.value;
      return { data: blocks };
    }));

  // CMS blocks for a page, falling back to English per key.
  r.get('/content/:page', cache(300),
    validate('params', z.object({ page: z.string().regex(/^[a-z0-9-]{1,50}$/) })),
    validate('query', z.object({ locale: z.enum(LOCALES).default('en') })),
    handle(async (_req, res) => {
      const rows = await db('content_blocks').where({ page: res.locals.params.page }).whereIn('locale', [...new Set(['en', res.locals.query.locale])]);
      /** @type {Record<string, unknown>} */
      const blocks = {};
      for (const row of rows.sort((a, b) => Number(a.locale !== 'en') - Number(b.locale !== 'en'))) blocks[row.key] = row.value;
      return { data: blocks };
    }));

  // Whitelisted site settings the public pages need (contact details, socials, legal/cert registration numbers).
  const PUBLIC_SETTINGS = ['contact_email', 'contact_phone', 'support_email', 'address', 'socials', 'whatsapp_number', 'company_name', 'emi_enabled', 'emi_no_cost_months', 'cin_number', 'udyam_number'];
  r.get('/settings/public', cache(600), handle(async () => {
    const rows = await db('settings').whereIn('key', PUBLIC_SETTINGS);
    return { data: Object.fromEntries(rows.map((row) => [row.key, row.value])) };
  }));

  r.get('/stats/public', cache(900), handle(async () => {
    const { rows } = await db.raw(`select
      (select count(*)::int from courses where status = 'published') as courses,
      (select count(*)::int from users where role = 'student' and status = 'active') as students,
      (select count(*)::int from users where role = 'trainer' and status = 'active') as trainers,
      (select round(avg(rating)::numeric, 1)::float from course_reviews where status = 'approved') as rating,
      (select count(*)::int from course_reviews where status = 'approved') as reviews`);
    return { data: rows[0] };
  }));

  return r;
}
