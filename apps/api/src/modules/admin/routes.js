import { Router } from 'express';
import { z } from 'zod';
import {
  adminCertificateSchema, adminUserCreateSchema, adminUserUpdateSchema, applicationPatchSchema, contentPutSchema, enrollmentGrantSchema,
  enrollmentPatchSchema, idParam, listQuery, messagePatchSchema, paymentDecisionSchema, reviewPatchSchema,
  settingsPutSchema, unclaimedPaymentSchema, translationParams, translationPutSchema, TRANSLATABLE,
  APPLICATION_STATUSES, CERTIFICATE_KINDS, ENROLLMENT_STATUSES, LOCALES, MESSAGE_STATUSES, ORDER_STATUSES, PAYMENT_METHODS,
  PAYMENT_STATUSES, REVIEW_STATUSES, ROLES, USER_STATUSES,
} from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { paginate, sortSpec } from '../../lib/paginate.js';
import { audit } from '../../lib/audit.js';
import { hashPassword } from '../../lib/passwords.js';
import { destroyUserSessions } from '../../lib/session.js';
import { notify, publish } from '../../lib/events.js';
import { checkoutService } from '../checkout/service.js';
import { classesService } from '../classes/service.js';
import { adminCatalogRoutes } from './catalog.js';
import { env } from '../../config/env.js';
import { enrollmentGrantedEmail, paymentRejectedEmail } from '../../emails/index.js';

const ITEM_TITLE = `coalesce(
  (select title from courses where o.item_type = 'course' and id = o.item_id),
  (select name from career_tracks where o.item_type = 'career_track' and id = o.item_id),
  (select name from combo_programs where o.item_type = 'combo' and id = o.item_id)) as item_title`;

/**
 * Admin back office (architecture §6 "Admin"). Everything here sits behind requireRole('admin')
 * and every mutation is written to audit_log.
 * @param {{ db: import('knex').Knex, razorpay: import('../../services/razorpay.js').RazorpayGateway, mailer: import('../../services/mailer.js').Mailer }} deps
 */
export function adminRoutes(deps) {
  const { db } = deps;
  const r = Router();
  const checkout = checkoutService(deps);
  r.use('/admin', requireRole('admin'));

  /** @param {import('express').Response} res @param {string} action @param {string} entity @param {number | null} entityId @param {unknown} [diff] */
  const log = (res, action, entity, entityId, diff) => audit(db, { actorId: res.locals.user.id, action, entity, entityId, diff });

  // ---------- Stats ----------
  r.get('/admin/stats', handle(async () => {
    const { rows: [k] } = await db.raw(`select
      (select coalesce(sum(total_paise), 0)::bigint from orders where status = 'paid') as revenue_total,
      (select coalesce(sum(total_paise), 0)::bigint from orders where status = 'paid' and paid_at > now() - interval '30 days') as revenue_30d,
      (select count(*)::int from orders where created_at > now() - interval '30 days') as orders_30d,
      (select count(*)::int from orders where status = 'paid' and created_at > now() - interval '30 days') as paid_30d,
      (select count(*)::int from users where role = 'student') as students,
      (select count(*)::int from users where role = 'student' and created_at > now() - interval '30 days') as new_students_30d,
      (select count(*)::int from users where role = 'trainer' and status = 'active') as trainers,
      (select count(*)::int from enrollments where status = 'active') as active_enrollments,
      (select count(*)::int from courses where status = 'published') as published_courses,
      (select count(*)::int from payments where method = 'upi' and status = 'submitted') as pending_upi,
      (select count(*)::int from course_reviews where status = 'pending') as pending_reviews,
      (select count(*)::int from blogs where status = 'review') as blogs_in_review,
      (select count(*)::int from contact_messages where status = 'new') as new_messages,
      (select count(*)::int from leads where stage = 'new') as new_leads,
      (select count(*)::int from leads where stage in ('new', 'contacted', 'demo_scheduled', 'demo_done') and follow_up_at < (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '1 day') AT TIME ZONE 'Asia/Kolkata') as follow_ups_due,
      ((select count(*)::int from internship_applications where status = 'new') + (select count(*)::int from trainer_applications where status = 'new')) as new_applications`);
    const { rows: revenueByDay } = await db.raw(`select d::date as day, coalesce(sum(o.total_paise), 0)::bigint as revenue, count(o.id)::int as orders
      from generate_series(current_date - 29, current_date, interval '1 day') d
      left join orders o on o.status = 'paid' and o.paid_at >= d and o.paid_at < d + interval '1 day'
      group by d order by d`);
    const topCourses = await db('courses as c').where('c.status', 'published').orderBy('students', 'desc').limit(5).select(
      'c.id', 'c.title', 'c.slug', db.raw(`(select count(*)::int from enrollments e where e.course_id = c.id and e.status = 'active') as students`));
    return {
      data: {
        kpis: k,
        funnel: { ordersCreated: k.orders_30d, ordersPaid: k.paid_30d, conversion: k.orders_30d ? Math.round((k.paid_30d / k.orders_30d) * 1000) / 10 : 0 },
        revenueByDay,
        topCourses,
      },
    };
  }));

  // ---------- Users ----------
  const userCols = ['u.id', 'u.email', 'u.name', 'u.phone', 'u.role', 'u.status', 'u.locale', 'u.last_login_at', 'u.created_at',
    db.raw('(u.google_sub is not null) as has_google'), db.raw('(u.password_hash is not null) as has_password')];

  r.get('/admin/users', validate('query', listQuery.extend({ role: z.enum(ROLES).optional(), status: z.enum(USER_STATUSES).optional() })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('users as u');
    if (f.role) base.where('u.role', f.role);
    if (f.status) base.where('u.status', f.status);
    if (f.q) base.where((w) => w.whereILike('u.email', `%${f.q}%`).orWhereILike('u.name', `%${f.q}%`).orWhereILike('u.phone', `%${f.q}%`));
    const [col, dir] = sortSpec(f.sort, { name: 'u.name', email: 'u.email', created: 'u.created_at', last_login: 'u.last_login_at' }, ['u.created_at', 'desc']);
    return paginate(base, f, (q) => q.select(userCols).orderBy(col, dir));
  }));

  /** @param {number} id */
  async function userDetail(id) {
    const user = await db('users as u').leftJoin('trainer_profiles as t', 't.user_id', 'u.id').where('u.id', id)
      .first([...userCols, 't.is_approved as trainer_approved', 't.bio', 't.expertise', 't.experience_years', 't.education']);
    if (!user) throw notFound('User');
    const [enrollments, orders] = await Promise.all([
      db('enrollments as e').join('courses as c', 'c.id', 'e.course_id').where('e.user_id', id).orderBy('e.enrolled_at', 'desc')
        .select('e.id', 'e.status', 'e.source', 'e.enrolled_at', 'c.id as course_id', 'c.title as course_title'),
      db('orders as o').where('o.user_id', id).orderBy('o.created_at', 'desc').limit(20)
        .select('o.id', 'o.status', 'o.total_paise', 'o.created_at', db.raw(ITEM_TITLE)),
    ]);
    return { ...user, enrollments, orders };
  }

  r.get('/admin/users/:id', validate('params', idParam), handle(async (_req, res) => ({ data: await userDetail(res.locals.params.id) })));

  r.post('/admin/users', validate('body', adminUserCreateSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    if (b.role !== 'student' && !b.password) {
      throw new AppError('validation_failed', 'Trainers and admins need a password', { password: ['Trainers and admins need a password'] });
    }
    const id = await db.transaction(async (trx) => {
      const [u] = await trx('users').insert({
        email: b.email, name: b.name, phone: b.phone, role: b.role,
        password_hash: b.password ? await hashPassword(b.password) : null,
      }).returning('id');
      if (b.role === 'trainer') await trx('trainer_profiles').insert({ user_id: u.id, is_approved: true });
      return u.id;
    });
    await log(res, 'users.create', 'users', id, { email: b.email, role: b.role });
    res.status(201);
    return { data: await userDetail(id) };
  }));

  r.patch('/admin/users/:id', validate('params', idParam), validate('body', adminUserUpdateSchema), handle(async (req, res) => {
    const id = res.locals.params.id;
    const b = res.locals.body;
    const existing = await db('users').where({ id }).first();
    if (!existing) throw notFound('User');
    if (id === res.locals.user.id && ((b.role && b.role !== 'admin') || (b.status && b.status !== 'active'))) {
      throw new AppError('conflict', 'You cannot demote or deactivate your own account');
    }
    const role = b.role ?? existing.role;
    if (role !== 'student' && !existing.password_hash && !b.password) {
      throw new AppError('validation_failed', 'Set a password before giving this account trainer or admin access', { password: ['Required for this role'] });
    }
    /** @type {Record<string, unknown>} */
    const patch = {};
    if (b.name !== undefined) patch.name = b.name;
    if ('phone' in req.body) patch.phone = b.phone;
    if (b.role !== undefined) patch.role = b.role;
    if (b.status !== undefined) patch.status = b.status;
    if (b.password) patch.password_hash = await hashPassword(b.password);
    await db.transaction(async (trx) => {
      if (Object.keys(patch).length) await trx('users').where({ id }).update(patch);
      if (role === 'trainer') {
        await trx('trainer_profiles').insert({ user_id: id, is_approved: b.trainerApproved ?? true })
          .onConflict('user_id').merge(b.trainerApproved !== undefined ? { is_approved: b.trainerApproved } : ['user_id']);
      }
    });
    // Access changes take effect immediately: drop every session for this user.
    if ((b.status && b.status !== 'active') || (b.role && b.role !== existing.role) || b.password || b.trainerApproved === false) {
      await destroyUserSessions(db, id);
    }
    await log(res, 'users.update', 'users', id, { ...b, password: b.password ? '[changed]' : undefined });
    return { data: await userDetail(id) };
  }));

  // ---------- Orders + payments ----------
  r.get('/admin/orders', validate('query', listQuery.extend({
    status: z.enum(ORDER_STATUSES).optional(), method: z.enum(PAYMENT_METHODS).optional(), userId: z.coerce.number().int().optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('orders as o').join('users as u', 'u.id', 'o.user_id');
    if (f.status) base.where('o.status', f.status);
    if (f.userId) base.where('o.user_id', f.userId);
    if (f.method) base.whereExists(db('payments as p').whereRaw('p.order_id = o.id').where('p.method', f.method));
    if (f.q) {
      const n = Number(f.q);
      base.where((w) => {
        w.whereILike('u.email', `%${f.q}%`).orWhereILike('u.name', `%${f.q}%`)
          .orWhereExists(db('payments as p').whereRaw('p.order_id = o.id').where('p.utr', f.q.toUpperCase()));
        if (Number.isInteger(n) && n > 0) w.orWhere('o.id', n);
      });
    }
    const [col, dir] = sortSpec(f.sort, { created: 'o.created_at', total: 'o.total_paise', paid: 'o.paid_at' }, ['o.created_at', 'desc']);
    return paginate(base, f, (q) => q.select(
      'o.id', 'o.item_type', 'o.item_id', 'o.subtotal_paise', 'o.discount_paise', 'o.total_paise', 'o.status', 'o.created_at', 'o.paid_at',
      'u.id as user_id', 'u.name as user_name', 'u.email as user_email', db.raw(ITEM_TITLE),
      db.raw('(select method from payments p where p.order_id = o.id order by p.id desc limit 1) as method'),
      db.raw('(select status from payments p where p.order_id = o.id order by p.id desc limit 1) as payment_status'),
    ).orderBy(col, dir));
  }));

  r.get('/admin/orders/:id', validate('params', idParam), handle(async (_req, res) => {
    const id = res.locals.params.id;
    const order = await db('orders as o').join('users as u', 'u.id', 'o.user_id').leftJoin('coupons as c', 'c.id', 'o.coupon_id').where('o.id', id)
      .first('o.*', 'u.name as user_name', 'u.email as user_email', 'c.code as coupon_code', db.raw(ITEM_TITLE));
    if (!order) throw notFound('Order');
    const [payments, enrollments] = await Promise.all([
      db('payments as p').leftJoin('users as v', 'v.id', 'p.verified_by').where('p.order_id', id).orderBy('p.id')
        .select('p.id', 'p.method', 'p.status', 'p.amount_paise', 'p.utr', 'p.provider_order_id', 'p.provider_payment_id', 'p.verified_at', 'p.created_at', 'v.name as verified_by_name'),
      db('enrollments as e').join('courses as c', 'c.id', 'e.course_id').where('e.order_id', id).select('e.id', 'e.status', 'c.title as course_title'),
    ]);
    return { data: { ...order, payments, enrollments } };
  }));

  r.get('/admin/payments', validate('query', listQuery.extend({
    status: z.enum(PAYMENT_STATUSES).optional(), method: z.enum(PAYMENT_METHODS).optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('payments as p').join('orders as o', 'o.id', 'p.order_id').join('users as u', 'u.id', 'o.user_id');
    if (f.status) base.where('p.status', f.status);
    if (f.method) base.where('p.method', f.method);
    if (f.q) base.where((w) => w.where('p.utr', f.q.toUpperCase()).orWhereILike('u.email', `%${f.q}%`));
    return paginate(base, f, (q) => q.select(
      'p.id', 'p.method', 'p.status', 'p.amount_paise', 'p.utr', 'p.created_at', 'p.updated_at', 'o.id as order_id', 'o.status as order_status',
      'u.name as user_name', 'u.email as user_email', db.raw(ITEM_TITLE),
    ).orderBy('p.updated_at', 'desc'));
  }));

  r.patch('/admin/payments/:id', validate('params', idParam), validate('body', paymentDecisionSchema), handle(async (req, res) => {
    const id = res.locals.params.id;
    const { action, note } = res.locals.body;
    const payment = await db.transaction(async (trx) => {
      const p = await trx('payments as p').join('orders as o', 'o.id', 'p.order_id').where('p.id', id).forUpdate()
        .first('p.*', 'o.user_id', 'o.status as order_status');
      if (!p) throw notFound('Payment');
      if (p.method !== 'upi') throw new AppError('conflict', 'Only UPI payments are verified by hand');
      if (p.status !== 'submitted') throw new AppError('conflict', `This payment is ${p.status}`);
      if (action === 'reject') {
        if (p.order_status !== 'pending') throw new AppError('conflict', `Order is ${p.order_status}`);
        await trx('payments').where({ id, status: 'submitted' }).update({
          status: 'rejected', verified_by: res.locals.user.id, verified_at: trx.fn.now(), raw: JSON.stringify({ note: note ?? null }),
        });
        await audit(trx, { actorId: res.locals.user.id, action: 'payments.reject', entity: 'payments', entityId: id, diff: { orderId: p.order_id, note } });
      }
      return p;
    });
    if (action === 'verify') {
      await checkout.fulfill(payment.order_id, { paymentId: id, status: 'verified', verifiedBy: res.locals.user.id });
      await notify(db, [payment.user_id], 'payment.verified', { orderId: payment.order_id });
    } else {
      await notify(db, [payment.user_id], 'payment.rejected', { orderId: payment.order_id, note: note ?? null });
      const u = await db('users').where({ id: payment.user_id }).first('email', 'name', 'locale');
      await deps.mailer.send({ to: u.email, ...paymentRejectedEmail({ name: u.name, orderId: payment.order_id, utr: payment.utr, note, link: `${env.WEB_ORIGIN}/checkout/orders/${payment.order_id}/upi`, locale: u.locale }) })
        .catch((err) => req.log?.warn({ err }, 'rejection email failed'));
    }
    const updated = await db('payments').where({ id }).first('id', 'status', 'verified_at');
    return { data: updated };
  }));

  // Bank-statement entries an admin records; matched against submitted UTRs automatically.
  r.get('/admin/unclaimed-payments', validate('query', listQuery.extend({ matched: z.stringbool().optional() })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('unclaimed_payments');
    if (f.matched !== undefined) f.matched ? base.whereNotNull('matched_payment_id') : base.whereNull('matched_payment_id');
    if (f.q) base.where('utr', f.q.toUpperCase());
    return paginate(base, f, (q) => q.select('*').orderBy('created_at', 'desc'));
  }));

  r.post('/admin/unclaimed-payments', validate('body', unclaimedPaymentSchema), handle(async (_req, res) => {
    const b = res.locals.body;
    const { row, payment } = await db.transaction(async (trx) => {
      const [inserted] = await trx('unclaimed_payments').insert({ utr: b.utr, amount_paise: b.amountPaise, sender: b.sender }).returning('*');
      await audit(trx, { actorId: res.locals.user.id, action: 'unclaimed_payments.create', entity: 'unclaimed_payments', entityId: inserted.id, diff: b });
      const p = await trx('payments as p').join('orders as o', 'o.id', 'p.order_id')
        .where({ 'p.utr': b.utr, 'p.amount_paise': b.amountPaise, 'p.status': 'submitted', 'p.method': 'upi', 'o.status': 'pending' })
        .forUpdate().first('p.id', 'p.order_id', 'o.user_id');
      if (p) await trx('unclaimed_payments').where({ id: inserted.id }).update({ matched_payment_id: p.id });
      return { row: inserted, payment: p ?? null };
    });
    let matched = null;
    if (payment) {
      await checkout.fulfill(payment.order_id, { paymentId: payment.id, status: 'verified', verifiedBy: res.locals.user.id });
      await notify(db, [payment.user_id], 'payment.verified', { orderId: payment.order_id });
      matched = { paymentId: payment.id, orderId: payment.order_id };
    }
    res.status(201);
    return { data: { ...row, matched_payment_id: matched?.paymentId ?? null, matched } };
  }));

  // ---------- Enrollments ----------
  r.get('/admin/enrollments', validate('query', listQuery.extend({
    status: z.enum(ENROLLMENT_STATUSES).optional(), courseId: z.coerce.number().int().optional(), userId: z.coerce.number().int().optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('enrollments as e').join('users as u', 'u.id', 'e.user_id').join('courses as c', 'c.id', 'e.course_id');
    if (f.status) base.where('e.status', f.status);
    if (f.courseId) base.where('e.course_id', f.courseId);
    if (f.userId) base.where('e.user_id', f.userId);
    if (f.q) base.where((w) => w.whereILike('u.email', `%${f.q}%`).orWhereILike('u.name', `%${f.q}%`).orWhereILike('c.title', `%${f.q}%`));
    return paginate(base, f, (q) => q.select('e.id', 'e.status', 'e.source', 'e.order_id', 'e.enrolled_at',
      'u.id as user_id', 'u.name as user_name', 'u.email as user_email', 'c.id as course_id', 'c.title as course_title').orderBy('e.enrolled_at', 'desc'));
  }));

  r.post('/admin/enrollments', validate('body', enrollmentGrantSchema), handle(async (_req, res) => {
    const { userId, courseId } = res.locals.body;
    const user = await db('users').where({ id: userId, role: 'student' }).first('id');
    if (!user) throw new AppError('validation_failed', 'Pick a student account', { userId: ['Pick a student account'] });
    const course = await db('courses').where({ id: courseId }).first('id', 'title');
    if (!course) throw new AppError('validation_failed', 'Pick a course', { courseId: ['Pick a course'] });
    const [row] = await db('enrollments').insert({ user_id: userId, course_id: courseId, status: 'active', source: 'admin' })
      .onConflict(['user_id', 'course_id']).merge({ status: 'active' }).returning(['id', 'status', 'source', 'enrolled_at']);
    await log(res, 'enrollments.grant', 'enrollments', row.id, { userId, courseId });
    await notify(db, [userId], 'enrollment.activated', { courseId, courseTitle: course.title });
    publish('enrollment.activated', [`user:${userId}`], { userId, courseIds: [courseId] });
    const u = await db('users').where({ id: userId }).first('email', 'name', 'locale');
    await deps.mailer.send({ to: u.email, ...enrollmentGrantedEmail({ name: u.name, title: course.title, link: `${env.WEB_ORIGIN}/dashboard/courses/${courseId}`, locale: u.locale }) })
      .catch(() => {});
    res.status(201);
    return { data: row };
  }));

  r.patch('/admin/enrollments/:id', validate('params', idParam), validate('body', enrollmentPatchSchema), handle(async (_req, res) => {
    const [row] = await db('enrollments').where({ id: res.locals.params.id }).update({ status: res.locals.body.status }).returning(['id', 'status', 'user_id', 'course_id']);
    if (!row) throw notFound('Enrollment');
    await log(res, `enrollments.${row.status === 'active' ? 'grant' : 'revoke'}`, 'enrollments', row.id, res.locals.body);
    return { data: row };
  }));

  // ---------- Applications ----------
  const APP_TABLE = /** @type {const} */ ({ internship: 'internship_applications', trainer: 'trainer_applications' });

  r.get('/admin/applications', validate('query', listQuery.extend({
    kind: z.enum(['internship', 'trainer']).default('internship'), status: z.enum(APPLICATION_STATUSES).optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const internship = f.kind === 'internship';
    const base = internship
      ? db('internship_applications as a').leftJoin('internships as p', 'p.id', 'a.internship_id')
      : db('trainer_applications as a').leftJoin('trainer_positions as p', 'p.id', 'a.position_id');
    if (f.status) base.where('a.status', f.status);
    if (f.q) base.where((w) => w.whereILike('a.name', `%${f.q}%`).orWhereILike('a.email', `%${f.q}%`));
    return paginate(base, f, (q) => q.select('a.*', 'p.title as opening_title', db.raw('(select url from media m where m.id = a.resume_media_id) as resume_url')).orderBy('a.created_at', 'desc'));
  }));

  r.patch('/admin/applications/:id', validate('params', idParam), validate('body', applicationPatchSchema), handle(async (_req, res) => {
    const { kind, status } = res.locals.body;
    const table = APP_TABLE[/** @type {'internship' | 'trainer'} */ (kind)];
    const [row] = await db(table).where({ id: res.locals.params.id }).update({ status }).returning(['id', 'status']);
    if (!row) throw notFound('Application');
    await log(res, `${table}.status`, table, row.id, { status });
    return { data: row };
  }));

  // ---------- Inbox, reviews, subscribers ----------
  r.get('/admin/messages', validate('query', listQuery.extend({ status: z.enum(MESSAGE_STATUSES).optional(), kind: z.enum(['contact', 'demo']).optional() })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('contact_messages');
    if (f.status) base.where('status', f.status);
    if (f.kind) base.where('kind', f.kind);
    if (f.q) base.where((w) => w.whereILike('name', `%${f.q}%`).orWhereILike('email', `%${f.q}%`).orWhereILike('subject', `%${f.q}%`));
    return paginate(base, f, (q) => q.select('*').orderBy('created_at', 'desc'));
  }));

  r.patch('/admin/messages/:id', validate('params', idParam), validate('body', messagePatchSchema), handle(async (_req, res) => {
    const [row] = await db('contact_messages').where({ id: res.locals.params.id }).update({ status: res.locals.body.status }).returning(['id', 'status']);
    if (!row) throw notFound('Message');
    await log(res, 'contact_messages.status', 'contact_messages', row.id, res.locals.body);
    return { data: row };
  }));

  r.get('/admin/reviews', validate('query', listQuery.extend({ status: z.enum(REVIEW_STATUSES).optional() })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('course_reviews as r').join('users as u', 'u.id', 'r.user_id').join('courses as c', 'c.id', 'r.course_id');
    if (f.status) base.where('r.status', f.status);
    if (f.q) base.where((w) => w.whereILike('c.title', `%${f.q}%`).orWhereILike('u.name', `%${f.q}%`).orWhereILike('r.body', `%${f.q}%`));
    return paginate(base, f, (q) => q.select('r.id', 'r.rating', 'r.body', 'r.status', 'r.created_at', 'u.name as user_name', 'u.email as user_email',
      'c.id as course_id', 'c.title as course_title').orderBy('r.created_at', 'desc'));
  }));

  r.patch('/admin/reviews/:id', validate('params', idParam), validate('body', reviewPatchSchema), handle(async (_req, res) => {
    const [row] = await db('course_reviews').where({ id: res.locals.params.id }).update({ status: res.locals.body.status }).returning(['id', 'status', 'user_id', 'course_id']);
    if (!row) throw notFound('Review');
    await log(res, 'course_reviews.status', 'course_reviews', row.id, res.locals.body);
    return { data: { id: row.id, status: row.status } };
  }));

  r.get('/admin/subscribers', validate('query', listQuery), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('newsletter_subscribers');
    if (f.q) base.whereILike('email', `%${f.q}%`);
    return paginate(base, f, (q) => q.select('id', 'email', 'status', 'subscribed_at', 'unsubscribed_at').orderBy('subscribed_at', 'desc'));
  }));

  // ---------- CMS content + settings ----------
  const pageParam = z.object({ page: z.string().regex(/^[a-z0-9-]{1,50}$/) });

  // Hindi (and later other) versions of catalog content; public reads fall back to English per field.
  const TRANSLATION_TABLE = /** @type {const} */ ({
    course: 'courses', track: 'career_tracks', combo: 'combo_programs', blog: 'blogs',
    story: 'success_stories', internship: 'internships', position: 'trainer_positions',
  });
  r.get('/admin/translations/:type/:id', validate('params', translationParams), validate('query', z.object({ locale: z.enum(['hi']).default('hi') })), handle(async (_req, res) => {
    const { type, id } = res.locals.params;
    const rows = await db('translations').where({ entity_type: type, entity_id: id, locale: res.locals.query.locale }).select('field', 'value');
    return { data: { fields: TRANSLATABLE[/** @type {keyof typeof TRANSLATABLE} */ (type)], values: Object.fromEntries(rows.map((t) => [t.field, t.value])) } };
  }));
  r.put('/admin/translations/:type/:id', validate('params', translationParams), validate('body', translationPutSchema), handle(async (_req, res) => {
    const { type, id } = res.locals.params;
    const t = /** @type {keyof typeof TRANSLATABLE} */ (type);
    const { locale, fields } = res.locals.body;
    /** @type {readonly string[]} */
    const allowed = TRANSLATABLE[t];
    const bad = Object.keys(fields).filter((f) => !allowed.includes(f));
    if (bad.length) throw new AppError('validation_failed', 'Some fields cannot be translated', Object.fromEntries(bad.map((f) => [`fields.${f}`, ['Not a translatable field']])));
    if (!(await db(TRANSLATION_TABLE[t]).where({ id }).first('id'))) throw notFound('Item');
    await db.transaction(async (trx) => {
      for (const [field, value] of Object.entries(fields)) {
        const key = { entity_type: t, entity_id: id, field, locale };
        if (value.trim() === '') await trx('translations').where(key).del();
        else await trx('translations').insert({ ...key, value }).onConflict(['entity_type', 'entity_id', 'field', 'locale']).merge({ value });
      }
    });
    await log(res, 'translation.update', TRANSLATION_TABLE[t], id, { locale, fields: Object.keys(fields) });
    const rows = await db('translations').where({ entity_type: t, entity_id: id, locale }).select('field', 'value');
    return { data: { fields: allowed, values: Object.fromEntries(rows.map((x) => [x.field, x.value])) } };
  }));

  r.get('/admin/content/:page', validate('params', pageParam), validate('query', z.object({ locale: z.enum(LOCALES).default('en') })), handle(async (_req, res) => {
    const rows = await db('content_blocks').where({ page: res.locals.params.page, locale: res.locals.query.locale }).select('key', 'value', 'updated_at');
    return { data: Object.fromEntries(rows.map((row) => [row.key, row.value])), meta: { locale: res.locals.query.locale } };
  }));

  /** Upsert the given blocks; a null value removes that block. */
  r.put('/admin/content/:page', validate('params', pageParam), validate('body', contentPutSchema), handle(async (_req, res) => {
    const { page } = res.locals.params;
    const { locale, blocks } = res.locals.body;
    await db.transaction(async (trx) => {
      for (const [key, value] of Object.entries(/** @type {Record<string, unknown>} */ (blocks))) {
        if (value === null) await trx('content_blocks').where({ page, key, locale }).del();
        else await trx('content_blocks').insert({ page, key, locale, value: JSON.stringify(value), updated_by: res.locals.user.id })
          .onConflict(['page', 'key', 'locale']).merge({ value: JSON.stringify(value), updated_by: res.locals.user.id, updated_at: trx.fn.now() });
      }
    });
    await log(res, 'content.update', 'content_blocks', null, { page, locale, keys: Object.keys(blocks) });
    const rows = await db('content_blocks').where({ page, locale }).select('key', 'value');
    return { data: Object.fromEntries(rows.map((row) => [row.key, row.value])) };
  }));

  r.get('/admin/settings', handle(async () => {
    const rows = await db('settings').select('key', 'value').orderBy('key');
    return { data: Object.fromEntries(rows.map((row) => [row.key, row.value])) };
  }));

  r.put('/admin/settings', validate('body', settingsPutSchema), handle(async (_req, res) => {
    const entries = Object.entries(/** @type {Record<string, unknown>} */ (res.locals.body));
    await db.transaction(async (trx) => {
      for (const [key, value] of entries) {
        if (value === null) await trx('settings').where({ key }).del();
        else await trx('settings').insert({ key, value: JSON.stringify(value) }).onConflict('key').merge();
      }
    });
    await log(res, 'settings.update', 'settings', null, { keys: entries.map(([k]) => k) });
    const rows = await db('settings').select('key', 'value').orderBy('key');
    return { data: Object.fromEntries(rows.map((row) => [row.key, row.value])) };
  }));

  // ---------- Audit log ----------
  r.get('/admin/audit-log', validate('query', listQuery.extend({
    entity: z.string().regex(/^[a-z_]{1,60}$/).optional(), entityId: z.coerce.number().int().optional(), actorId: z.coerce.number().int().optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('audit_log as a').leftJoin('users as u', 'u.id', 'a.actor_id');
    if (f.entity) base.where('a.entity', f.entity);
    if (f.entityId) base.where('a.entity_id', f.entityId);
    if (f.actorId) base.where('a.actor_id', f.actorId);
    if (f.q) base.whereILike('a.action', `%${f.q}%`);
    return paginate(base, f, (q) => q.select('a.id', 'a.action', 'a.entity', 'a.entity_id', 'a.diff', 'a.at', 'u.name as actor_name', 'u.email as actor_email').orderBy('a.at', 'desc'));
  }));

  // ---------- Certificates (all 5 template types) ----------
  const classes = classesService(db);
  r.get('/admin/certificates', validate('query', listQuery.extend({
    kind: z.enum(CERTIFICATE_KINDS).optional(),
  })), handle(async (_req, res) => {
    const f = res.locals.query;
    const base = db('certificates as k')
      .leftJoin('courses as c', 'c.id', 'k.course_id')
      .leftJoin('career_tracks as tr', 'tr.id', 'k.track_id')
      .leftJoin('users as u', 'u.id', 'k.user_id');
    if (f.kind) base.where('k.kind', f.kind);
    if (f.q) {
      base.where((w) => w
        .whereILike('k.code', `%${f.q}%`)
        .orWhereILike('k.name', `%${f.q}%`)
        .orWhereILike('k.title', `%${f.q}%`)
        .orWhereILike('c.title', `%${f.q}%`));
    }
    return paginate(base, f, (q) => q.select(
      'k.id', 'k.code', 'k.kind', 'k.name',
      db.raw('coalesce(k.title, c.title, tr.name) as title'),
      'k.track_label', 'k.domain', db.raw('coalesce(k.period, c.duration, tr.duration) as period'),
      'k.venue', 'k.issued_at', 'k.revoked_at', 'u.email as user_email',
    ).orderBy('k.issued_at', 'desc'));
  }));

  r.post('/admin/certificates', validate('body', adminCertificateSchema), handle(async (_req, res) => {
    const cert = await classes.issueCustomCertificate(res.locals.body, res.locals.user.id);
    await log(res, 'certificate.issue', 'certificates', cert.id, { kind: cert.kind, code: cert.code, name: cert.name });
    res.status(201);
    return { data: cert };
  }));

  r.post('/admin/certificates/:id/revoke', validate('params', idParam), handle(async (_req, res) => {
    const [row] = await db('certificates').where({ id: res.locals.params.id }).update({ revoked_at: db.fn.now() }).returning('*');
    if (!row) throw notFound('Certificate');
    await log(res, 'certificate.revoke', 'certificates', row.id, { code: row.code });
    return { data: row };
  }));

  r.post('/admin/certificates/:id/reissue', validate('params', idParam), handle(async (_req, res) => {
    const [row] = await db('certificates').where({ id: res.locals.params.id }).update({ revoked_at: null, issued_at: db.fn.now(), issued_by: res.locals.user.id }).returning('*');
    if (!row) throw notFound('Certificate');
    await log(res, 'certificate.reissue', 'certificates', row.id, { code: row.code });
    return { data: row };
  }));

  r.use(adminCatalogRoutes({ db }));
  return r;
}
