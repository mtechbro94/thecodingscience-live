/** Money is stored as integer paise everywhere. These helpers are the only place rupees appear. */

/** @param {number | string} rupees  @returns {number} */
export function rupeesToPaise(rupees) {
  const n = typeof rupees === 'string' ? Number(rupees) : rupees;
  if (!Number.isFinite(n)) throw new TypeError(`Invalid amount: ${rupees}`);
  return Math.round(n * 100);
}

/** @param {number} paise */
export function paiseToRupees(paise) {
  return paise / 100;
}

const inrWhole = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inrPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Whole rupees show no decimals (₹4,999); amounts with paise always show two (₹4,499.10). @param {number} paise */
export function formatINR(paise) {
  return (paise % 100 === 0 ? inrWhole : inrPaise).format(paise / 100);
}

/**
 * Apply a coupon, never going below zero. pct is a whole-number percent.
 * @param {number} subtotalPaise
 * @param {'pct' | 'fixed'} type
 * @param {number} value
 * @returns {{ discount: number, total: number }}
 */
export function applyDiscount(subtotalPaise, type, value) {
  const raw = type === 'pct' ? Math.round((subtotalPaise * Math.min(Math.max(value, 0), 100)) / 100) : Math.max(value, 0);
  const discount = Math.min(raw, subtotalPaise);
  return { discount, total: subtotalPaise - discount };
}

/** Razorpay's lowest amount for card EMI; below it EMI options don't appear in Checkout. */
export const EMI_MIN_PAISE = 300_000;

/**
 * What to tell students about EMI for an amount, from the `emi_enabled` / `emi_no_cost_months`
 * settings. Razorpay runs the EMI itself; this only decides the message. With no-cost months set
 * (a no-cost offer configured in Razorpay), the monthly figure is the amount split evenly, rounded up.
 * @param {number} totalPaise
 * @param {{ emi_enabled?: unknown, emi_no_cost_months?: unknown } | null | undefined} settings
 * @returns {null | { noCostMonths: number | null, monthlyPaise: number | null }}
 */
export function emiOffer(totalPaise, settings) {
  if (settings?.emi_enabled !== true || totalPaise < EMI_MIN_PAISE) return null;
  const m = Number(settings.emi_no_cost_months);
  const months = Number.isInteger(m) && m >= 2 && m <= 24 ? m : null;
  return { noCostMonths: months, monthlyPaise: months ? Math.ceil(totalPaise / months / 100) * 100 : null };
}
