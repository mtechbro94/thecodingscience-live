import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

const API = 'https://api.razorpay.com/v1';

/**
 * @typedef {object} RazorpayGateway
 * @property {() => boolean} configured
 * @property {string | undefined} keyId
 * @property {(o: { amountPaise: number, receipt: string, notes?: Record<string, string> }) => Promise<{ id: string }>} createOrder
 * @property {(orderId: string, paymentId: string, signature: string) => boolean} verifyPaymentSignature
 * @property {(rawBody: Buffer, signature: string) => boolean} verifyWebhookSignature
 */

/** @param {string} a @param {string} b */
function safeEqualHex(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Razorpay Orders API + signature checks.
 * @param {{ keyId?: string, keySecret?: string, webhookSecret?: string }} [cfg]
 * @returns {RazorpayGateway}
 */
export function razorpayGateway(cfg = { keyId: env.RAZORPAY_KEY_ID, keySecret: env.RAZORPAY_KEY_SECRET, webhookSecret: env.RAZORPAY_WEBHOOK_SECRET }) {
  return {
    configured: () => !!(cfg.keyId && cfg.keySecret),
    keyId: cfg.keyId,

    async createOrder({ amountPaise, receipt, notes }) {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Razorpay order creation failed (${res.status})`);
      return res.json();
    },

    verifyPaymentSignature(orderId, paymentId, signature) {
      if (!cfg.keySecret) return false;
      const expected = createHmac('sha256', cfg.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
      return safeEqualHex(expected, signature);
    },

    verifyWebhookSignature(rawBody, signature) {
      if (!cfg.webhookSecret) return false;
      const expected = createHmac('sha256', cfg.webhookSecret).update(rawBody).digest('hex');
      return safeEqualHex(expected, signature);
    },
  };
}
