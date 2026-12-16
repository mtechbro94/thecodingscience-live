import QRCode from 'qrcode';
import { applyDiscount, formatINR } from '@tcs/shared';
import { env } from '../../config/env.js';
import { AppError, notFound } from '../../middleware/errors.js';
import { audit } from '../../lib/audit.js';
import { logger } from '../../lib/logger.js';
import { publish } from '../../lib/events.js';
import { adminAlertEmail, receiptEmail } from '../../emails/index.js';
import { classesService } from '../classes/service.js';
import { leadsService } from '../leads/service.js';

/** @typedef {import('@tcs/shared').OrderItemType} ItemType */

const ITEM_TABLE = { course: 'courses', career_track: 'career_tracks', combo: 'combo_programs' };

/**
 * Pricing, coupons, orders and fulfilment (architecture §9).
 * Fulfilment is idempotent: Razorpay verify, the webhook and UPI matching may all race to complete
 * the same order, and only the first one (holding the row lock) does the work.
 * @param {{ db: import('knex').Knex, razorpay: import('../../services/razorpay.js').RazorpayGateway, mailer: import('../../services/mailer.js').Mailer }} deps
 */
export function checkoutService({ db, razorpay, mailer }) {
  /** Resolve a published item by type + slug, with its price and the course ids it grants. @param {ItemType} type @param {string} slug */
  async function resolveItem(type, slug) {
    const row = await db(ITEM_TABLE[type]).where({ slug, status: 'published' }).first();
    if (!row) throw notFound(type === 'course' ? 'Course' : type === 'career_track' ? 'Career track' : 'Program');
    let courseIds = [row.id];
    if (type === 'career_track') {
      courseIds = await db('career_track_courses as tc').join('courses as c', 'c.id', 'tc.course_id')
        .where({ 'tc.track_id': row.id, 'c.status': 'published' }).orderBy('tc.position').pluck('c.id');
    } else if (type === 'combo') {
      courseIds = await db('combo_program_courses as pc').join('courses as c', 'c.id', 'pc.course_id')
        .where({ 'pc.program_id': row.id, 'c.status': 'published' }).orderBy('pc.position').pluck('c.id');
    }
    if (!courseIds.length) throw new AppError('conflict', 'This program has no courses available yet.');
    return { id: row.id, type, slug, title: row.title ?? row.name, pricePaise: row.price_paise, courseIds };
  }

  /** Courses of the item this user already has. @param {number} userId @param {number[]} courseIds */
  async function grantedCourseIds(userId, courseIds) {
    return db('enrollments').where({ user_id: userId, status: 'active' }).whereIn('course_id', courseIds).pluck('course_id');
  }

  /**
   * Validate a coupon for this user and item. Returns null for no code.
   * @param {string | undefined} code @param {number} userId @param {Awaited<ReturnType<typeof resolveItem>>} item
   */
  async function resolveCoupon(code, userId, item) {
    if (!code) return null;
    const c = await db('coupons').whereRaw('code = ?', [code]).first();
    const invalid = (/** @type {string} */ msg) => new AppError('validation_failed', msg, { couponCode: [msg] });
    if (!c || !c.is_active) throw invalid('That coupon code is not valid.');
    const now = Date.now();
    if (c.valid_from && new Date(c.valid_from).getTime() > now) throw invalid('That coupon is not active yet.');
    if (c.valid_until && new Date(c.valid_until).getTime() < now) throw invalid('That coupon has expired.');
    if (item.pricePaise < c.min_purchase_paise) throw invalid(`This coupon needs a minimum purchase of ${formatINR(c.min_purchase_paise)}.`);
    const scope = c.applies_to ?? {};
    if (scope.item_types && !scope.item_types.includes(item.type)) throw invalid("This coupon doesn't apply to this item.");
    if (scope.slugs && !scope.slugs.includes(item.slug)) throw invalid("This coupon doesn't apply to this item.");
    const [{ used }] = await db('coupon_redemptions').where({ coupon_id: c.id }).count({ used: '*' });
    if (c.max_uses && Number(used) >= c.max_uses) throw invalid('This coupon has been fully used.');
    if (await db('coupon_redemptions').where({ coupon_id: c.id, user_id: userId }).first()) throw invalid("You've already used this coupon.");
    return c;
  }

  /** @param {number} userId @param {{ itemType: ItemType, slug: string, couponCode?: string }} input */
  async function quote(userId, input) {
    const item = await resolveItem(input.itemType, input.slug);
    const owned = await grantedCourseIds(userId, item.courseIds);
    if (owned.length === item.courseIds.length) throw new AppError('conflict', "You're already enrolled in everything this includes.");
    const coupon = await resolveCoupon(input.couponCode || undefined, userId, item);
    const { discount, total } = coupon ? applyDiscount(item.pricePaise, coupon.type, coupon.value) : { discount: 0, total: item.pricePaise };
    return { item, coupon, subtotal: item.pricePaise, discount, total };
  }

  /**
   * Complete an order exactly once: payment → captured/verified, order → paid, enrollments, coupon redemption.
   * @param {number} orderId
   * @param {{ paymentId?: number, providerPaymentId?: string, signature?: string, status: 'captured' | 'verified', verifiedBy?: number, raw?: unknown }} p
   * @returns {Promise<boolean>} true if this call fulfilled it, false if it was already paid
   */
  async function fulfill(orderId, p) {
    const result = await db.transaction(async (trx) => {
      const order = await trx('orders').where({ id: orderId }).forUpdate().first();
      if (!order) throw notFound('Order');
      if (order.status === 'paid') return null;
      if (order.status !== 'pending') throw new AppError('conflict', `Order is ${order.status}`);

      if (order.batch_id) {
        await classesService(trx).assertJoinable(trx, order.batch_id, order.item_id, order.user_id);
      }

      if (order.coupon_id) {
        const coupon = await trx('coupons').where({ id: order.coupon_id }).forUpdate().first();
        if (!coupon || !coupon.is_active) throw new AppError('conflict', 'This coupon is no longer active');
        const [{ used }] = await trx('coupon_redemptions').where({ coupon_id: coupon.id }).count({ used: '*' });
        if (coupon.max_uses && Number(used) >= coupon.max_uses) throw new AppError('conflict', 'This coupon has reached its usage limit');
        if (await trx('coupon_redemptions').where({ coupon_id: coupon.id, user_id: order.user_id }).first()) {
          throw new AppError('conflict', 'You have already used this coupon');
        }
        await trx('coupon_redemptions').insert({ coupon_id: coupon.id, user_id: order.user_id, order_id: orderId }).onConflict('order_id').ignore();
      }

      const payment = p.paymentId
        ? await trx('payments').where({ id: p.paymentId, order_id: orderId }).first()
        : await trx('payments').where({ order_id: orderId }).orderBy('id', 'desc').first();
      if (payment) {
        await trx('payments').where({ id: payment.id }).update({
          status: p.status,
          ...(p.providerPaymentId ? { provider_payment_id: p.providerPaymentId } : {}),
          ...(p.signature ? { signature: p.signature } : {}),
          ...(p.raw ? { raw: JSON.stringify(p.raw) } : {}),
          verified_by: p.verifiedBy ?? null,
          verified_at: trx.fn.now(),
        });
      }
      await trx('orders').where({ id: orderId }).update({ status: 'paid', paid_at: trx.fn.now() });

      const item = await resolveItemById(trx, order.item_type, order.item_id);
      for (const courseId of item.courseIds) {
        const existingEnrollment = await trx('enrollments').where({ user_id: order.user_id, course_id: courseId }).first('id', 'status', 'batch_id');
        if (existingEnrollment?.status === 'active') {
          if (order.batch_id && !existingEnrollment.batch_id) {
            await trx('enrollments').where({ id: existingEnrollment.id }).update({ batch_id: order.batch_id });
          }
          continue;
        }
        await trx('enrollments')
          .insert({ user_id: order.user_id, course_id: courseId, order_id: orderId, status: 'active', source: 'purchase', batch_id: order.batch_id ?? null })
          .onConflict(['user_id', 'course_id']).merge({ status: 'active', order_id: orderId, ...(order.batch_id ? { batch_id: order.batch_id } : {}) });
      }
      // A demo lead with the buyer's email closes as enrolled, in the same transaction.
      const buyer = await trx('users').where({ id: order.user_id }).first('email');
      if (buyer?.email) await leadsService(db).markEnrolled(trx, { userId: order.user_id, email: buyer.email, courseIds: item.courseIds });
      await audit(trx, { actorId: p.verifiedBy ?? null, action: 'order.paid', entity: 'orders', entityId: orderId, diff: { method: payment?.method, status: p.status } });
      return { order, item };
    });
    if (!result) return false;
    publish('payment.verified', [`user:${result.order.user_id}`, 'role:admin'], { orderId, status: 'paid' });
    publish('enrollment.activated', [`user:${result.order.user_id}`], { userId: result.order.user_id, courseIds: result.item.courseIds, orderId });
    // After commit: receipt email (best-effort; moves onto the job queue in the platform phase).
    const user = await db('users').where({ id: result.order.user_id }).first('email', 'name', 'locale');
    mailer.send({
      to: user.email,
      ...receiptEmail({ name: user.name, title: result.item.title, amountPaise: result.order.total_paise, orderId, link: `${env.WEB_ORIGIN}/dashboard`, locale: user.locale }),
    }).catch((err) => logger.warn({ err, orderId }, 'receipt email failed'));
    return true;
  }

  /** @param {import('knex').Knex} trx @param {ItemType} type @param {number} id */
  async function resolveItemById(trx, type, id) {
    const row = await trx(ITEM_TABLE[type]).where({ id }).first();
    let courseIds = [id];
    if (type === 'career_track') courseIds = await trx('career_track_courses').where({ track_id: id }).orderBy('position').pluck('course_id');
    if (type === 'combo') courseIds = await trx('combo_program_courses').where({ program_id: id }).orderBy('position').pluck('course_id');
    return { title: row?.title ?? row?.name ?? 'your purchase', courseIds };
  }

  /** UPI deep link + server-generated QR (replaces api.qrserver.com). @param {any} order */
  async function upiDetails(order) {
    const params = new URLSearchParams({ pa: env.UPI_ID, pn: env.UPI_PAYEE, am: (order.total_paise / 100).toFixed(2), cu: 'INR', tn: `TCS order ${order.id}` });
    const link = `upi://pay?${params}`;
    return { upiId: env.UPI_ID, payee: env.UPI_PAYEE, amountPaise: order.total_paise, link, qr: await QRCode.toDataURL(link, { margin: 1, width: 280 }) };
  }

  return {
    quote,
    fulfill,
    upiDetails,

    /** @param {{ id: number, email: string, name: string }} user @param {{ itemType: ItemType, slug: string, couponCode?: string, method: 'razorpay' | 'upi', batchId?: number }} input */
    async createOrder(user, input) {
      const q = await quote(user.id, input);
      if (input.method === 'razorpay' && !razorpay.configured() && q.total > 0) {
        throw new AppError('bad_request', 'Card/UPI checkout via Razorpay is not available yet. Please use direct UPI.');
      }

      const created = await db.transaction(async (trx) => {
        // Courses with open batches need one picked, so the student lands in a class with a start date.
        let batchId = null;
        if (q.item.type === 'course') {
          const open = await classesService(trx).openBatches(q.item.id);
          if (input.batchId) batchId = (await classesService(trx).assertJoinable(trx, input.batchId, q.item.id, user.id)).id;
          else if (open.some((b) => b.seats_left !== 0)) throw new AppError('validation_failed', 'Pick a batch', { batchId: ['Pick a batch'] });
        }

        const [order] = await trx('orders').insert({
          user_id: user.id, item_type: q.item.type, item_id: q.item.id,
          subtotal_paise: q.subtotal, discount_paise: q.discount, total_paise: q.total, coupon_id: q.coupon?.id ?? null, batch_id: batchId,
        }).returning('*');

        if (q.total === 0) return { order, rzp: null };

        if (input.method === 'razorpay') {
          const rzp = await razorpay.createOrder({ amountPaise: q.total, receipt: `order_${order.id}`, notes: { order_id: String(order.id), item: q.item.slug } });
          await trx('payments').insert({ order_id: order.id, method: 'razorpay', provider_order_id: rzp.id, amount_paise: q.total });
          return { order, rzp };
        }

        await trx('payments').insert({ order_id: order.id, method: 'upi', amount_paise: q.total });
        return { order, rzp: null };
      });

      if (q.total === 0) {
        await fulfill(created.order.id, { status: 'verified' });
        return { orderId: created.order.id, status: 'paid', total: 0 };
      }

      if (input.method === 'razorpay' && created.rzp) {
        return {
          orderId: created.order.id, status: 'pending', total: q.total,
          razorpay: { keyId: razorpay.keyId, orderId: created.rzp.id, amount: q.total, currency: 'INR', name: 'The Coding Science', description: q.item.title, prefill: { name: user.name, email: user.email } },
        };
      }

      return { orderId: created.order.id, status: 'pending', total: q.total, upi: await upiDetails(created.order) };
    },

    /** @param {number} userId @param {{ orderId: number, razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string }} v */
    async verifyRazorpay(userId, v) {
      const payment = await db('payments as p').join('orders as o', 'o.id', 'p.order_id')
        .where({ 'o.id': v.orderId, 'o.user_id': userId, 'p.provider_order_id': v.razorpayOrderId, 'p.method': 'razorpay' }).first('p.id');
      if (!payment) throw notFound('Order');
      if (!razorpay.verifyPaymentSignature(v.razorpayOrderId, v.razorpayPaymentId, v.razorpaySignature)) {
        await db('payments').where({ id: payment.id }).update({ status: 'failed' });
        throw new AppError('bad_request', 'Payment verification failed. If money was deducted, it will be confirmed automatically or refunded.');
      }
      await fulfill(v.orderId, { paymentId: payment.id, providerPaymentId: v.razorpayPaymentId, signature: v.razorpaySignature, status: 'captured' });
    },

    /** Webhook: payment.captured / order.paid. Idempotent on the provider order id. @param {any} event */
    async handleWebhook(event) {
      const entity = event?.payload?.payment?.entity;
      if (!['payment.captured', 'order.paid'].includes(event?.event) || !entity?.order_id) return { handled: false };
      const payment = await db('payments').where({ provider_order_id: entity.order_id, method: 'razorpay' }).first();
      if (!payment) return { handled: false };
      if (entity.amount !== payment.amount_paise) {
        logger.error({ orderId: payment.order_id, expected: payment.amount_paise, got: entity.amount }, 'Razorpay amount mismatch');
        return { handled: false };
      }
      try {
        const did = await fulfill(payment.order_id, { paymentId: payment.id, providerPaymentId: entity.id, status: 'captured', raw: event });
        return { handled: true, fulfilled: did };
      } catch (err) {
        if (err instanceof AppError && err.code === 'conflict') {
          logger.warn({ orderId: payment.order_id, msg: err.message }, 'Ignoring Razorpay webhook for non-pending order');
          return { handled: false };
        }
        throw err;
      }
    },

    /** Student submits a UTR. Exact amount + UTR match against unclaimed_payments verifies automatically. @param {number} userId @param {number} orderId @param {string} utr */
    async submitUtr(userId, orderId, utr) {
      const state = await db.transaction(async (trx) => {
        const order = await trx('orders').where({ id: orderId, user_id: userId }).forUpdate().first();
        if (!order) throw notFound('Order');
        if (order.status === 'paid') return { alreadyPaid: true, payment: null, matched: false };
        if (order.status !== 'pending') throw new AppError('conflict', `This order is ${order.status}.`);
        const payment = await trx('payments').where({ order_id: orderId, method: 'upi' }).orderBy('id', 'desc').forUpdate().first();
        if (!payment) throw new AppError('conflict', 'This order is not a UPI order.');
        const taken = await trx('payments').where({ utr }).whereNot({ id: payment.id }).whereNot({ status: 'rejected' }).first();
        if (taken) throw new AppError('validation_failed', 'This UTR has already been submitted.', { utr: ['This UTR has already been submitted.'] });
        await trx('payments').where({ id: payment.id }).update({
          utr, status: 'submitted', verified_by: null, verified_at: null, raw: null,
        });

        const match = await trx('unclaimed_payments').where({ utr, amount_paise: payment.amount_paise }).whereNull('matched_payment_id').forUpdate().first();
        if (match) {
          await trx('unclaimed_payments').where({ id: match.id }).update({ matched_payment_id: payment.id });
          return { alreadyPaid: false, payment, matched: true };
        }
        return { alreadyPaid: false, payment, matched: false };
      });

      if (state.alreadyPaid) return { status: 'paid' };
      if (state.matched && state.payment) {
        await fulfill(orderId, { paymentId: state.payment.id, status: 'verified' });
        return { status: 'paid' };
      }
      if (!state.payment) throw notFound('Order');
      publish('upi.submitted', ['role:admin'], { orderId, paymentId: state.payment.id, utr, amountPaise: state.payment.amount_paise });
      if (env.ADMIN_ALERT_EMAIL) {
        mailer.send({ to: env.ADMIN_ALERT_EMAIL, ...adminAlertEmail({ title: `UPI payment to verify: order #${orderId}`, lines: [`UTR ${utr}`, `Amount ${formatINR(state.payment.amount_paise)}`], link: `${env.WEB_ORIGIN}/admin/payments` }) })
          .catch((err) => logger.warn({ err }, 'admin alert failed'));
      }
      return { status: 'submitted' };
    },

    /** @param {number} userId @param {number} orderId */
    async orderStatus(userId, orderId) {
      const order = await db('orders').where({ id: orderId, user_id: userId }).first();
      if (!order) throw notFound('Order');
      const payment = await db('payments').where({ order_id: orderId }).orderBy('id', 'desc').first('method', 'status', 'utr');
      const item = await resolveItemById(db, order.item_type, order.item_id);
      return {
        id: order.id, status: order.status, itemType: order.item_type, itemId: order.item_id, itemTitle: item.title,
        subtotal: order.subtotal_paise, discount: order.discount_paise, total: order.total_paise,
        createdAt: order.created_at, paidAt: order.paid_at, payment: payment ?? null,
        upi: payment?.method === 'upi' && order.status === 'pending' ? await upiDetails(order) : undefined,
      };
    },
  };
}
