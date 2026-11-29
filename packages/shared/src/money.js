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
