import express, { Router } from 'express';
import { z } from 'zod';
import { checkoutItemSchema, createOrderSchema, razorpayVerifySchema, upiSubmitSchema } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { limiter } from '../../middleware/rateLimit.js';
import { AppError } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { logger } from '../../lib/logger.js';
import { itemTitle, reqLocale } from '../../lib/translate.js';
import { classesService } from '../classes/service.js';
import { checkoutService } from './service.js';

const orderParam = z.object({ id: z.coerce.number().int().positive() });

/**
 * Student checkout (architecture §6 "Checkout", §9).
 * @param {{ db: import('knex').Knex, razorpay: import('../../services/razorpay.js').RazorpayGateway, mailer: import('../../services/mailer.js').Mailer }} deps
 */
export function checkoutRoutes(deps) {
  const r = Router();
  const svc = checkoutService(deps);
  const student = requireRole('student');

  // EMI runs inside Razorpay Checkout; these settings only drive the "EMI available" message.
  r.get('/checkout/options', handle(async () => {
    const rows = await deps.db('settings').whereIn('key', ['emi_enabled', 'emi_no_cost_months']).select('key', 'value');
    const emi = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    return { data: { razorpay: deps.razorpay.configured(), upi: true, emi: deps.razorpay.configured() ? emi : {} } };
  }));

  r.post('/checkout/quote', student, validate('body', checkoutItemSchema), handle(async (req, res) => {
    const q = await svc.quote(res.locals.user.id, res.locals.body);
    const title = await itemTitle(deps.db, q.item.type, q.item.id, q.item.title, reqLocale(req));
    const batches = q.item.type === 'course' ? await classesService(deps.db).openBatches(q.item.id) : [];
    return {
      data: {
        item: { type: q.item.type, slug: q.item.slug, title, courseCount: q.item.courseIds.length },
        subtotal: q.subtotal, discount: q.discount, total: q.total, coupon: q.coupon ? { code: q.coupon.code } : null, batches,
      },
    };
  }));

  r.post('/checkout/orders', student, limiter(deps.db, 'orders', { windowMs: 60 * 60_000, limit: 20 }), validate('body', createOrderSchema), handle(async (_req, res) => {
    res.status(201);
    return { data: await svc.createOrder(res.locals.user, res.locals.body) };
  }));

  r.post('/checkout/razorpay/verify', student, validate('body', razorpayVerifySchema), handle(async (_req, res) => {
    await svc.verifyRazorpay(res.locals.user.id, res.locals.body);
    return { data: { status: 'paid' } };
  }));

  r.get('/checkout/orders/:id', student, validate('params', orderParam), handle(async (req, res) => {
    const order = await svc.orderStatus(res.locals.user.id, res.locals.params.id);
    order.itemTitle = await itemTitle(deps.db, order.itemType, order.itemId, order.itemTitle, reqLocale(req));
    return { data: order };
  }));

  r.post('/checkout/orders/:id/upi', student, validate('params', orderParam), validate('body', upiSubmitSchema), handle(async (_req, res) => ({
    data: await svc.submitUtr(res.locals.user.id, res.locals.params.id, res.locals.body.utr.toUpperCase()),
  })));

  return r;
}

/**
 * Razorpay webhook. Mounted before the JSON parser because the signature covers the raw body.
 * @param {Parameters<typeof checkoutService>[0]} deps
 */
export function razorpayWebhook(deps) {
  const svc = checkoutService(deps);
  return [
    express.raw({ type: 'application/json', limit: '1mb' }),
    handle(async (req) => {
      const signature = req.get('x-razorpay-signature') ?? '';
      if (!Buffer.isBuffer(req.body) || !deps.razorpay.verifyWebhookSignature(req.body, signature)) {
        throw new AppError('forbidden', 'Invalid webhook signature');
      }
      let event;
      try {
        event = JSON.parse(req.body.toString('utf8'));
      } catch {
        throw new AppError('bad_request', 'Malformed webhook JSON payload');
      }
      const result = await svc.handleWebhook(event);
      logger.info({ result }, 'razorpay webhook');
      return { ok: true };
    }),
  ];
}
