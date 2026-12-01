import { describe, expect, it } from 'vitest';
import { applyDiscount, can, contactSchema, emiOffer, formatINR, internshipApplicationSchema, parseFaq, rupeesToPaise, slugify } from '../src/index.js';

describe('money', () => {
  it('offers EMI only when enabled and above the Razorpay minimum', () => {
    expect(emiOffer(500000, null)).toBeNull();
    expect(emiOffer(500000, { emi_enabled: 'true' })).toBeNull();
    expect(emiOffer(299900, { emi_enabled: true })).toBeNull();
    expect(emiOffer(500000, { emi_enabled: true })).toEqual({ noCostMonths: null, monthlyPaise: null });
    expect(emiOffer(1499900, { emi_enabled: true, emi_no_cost_months: 6 })).toEqual({ noCostMonths: 6, monthlyPaise: 250000 });
    expect(emiOffer(1000000, { emi_enabled: true, emi_no_cost_months: 3 })?.monthlyPaise).toBe(333400);
    expect(emiOffer(500000, { emi_enabled: true, emi_no_cost_months: 1 })?.noCostMonths).toBeNull();
  });

  it('converts rupees (incl. MySQL decimal strings) to integer paise', () => {
    expect(rupeesToPaise('4999.00')).toBe(499900);
    expect(rupeesToPaise(19.995)).toBe(2000);
  });
  it('applies pct and fixed coupons without going negative', () => {
    expect(applyDiscount(10000, 'pct', 25)).toEqual({ discount: 2500, total: 7500 });
    expect(applyDiscount(10000, 'fixed', 50000)).toEqual({ discount: 10000, total: 0 });
    expect(applyDiscount(10000, 'pct', 150)).toEqual({ discount: 10000, total: 0 });
  });
  it('formats INR', () => {
    expect(formatINR(499900)).toContain('4,999');
    expect(formatINR(449910)).toContain('4,499.10');
    expect(formatINR(499900)).not.toContain('.');
  });
});

describe('roles', () => {
  it('checks permissions', () => {
    expect(can('admin', 'payments:verify')).toBe(true);
    expect(can('trainer', 'payments:verify')).toBe(false);
    expect(can(null, 'catalog:read')).toBe(false);
  });
});

describe('schemas + slug', () => {
  it('normalises email and rejects short messages', () => {
    expect(contactSchema.parse({ name: 'Ab', email: 'A@B.CO', message: 'hello world!' }).email).toBe('a@b.co');
    expect(contactSchema.safeParse({ name: 'Ab', email: 'a@b.co', message: 'hi' }).success).toBe(false);
  });
  it('only accepts http(s) links', () => {
    const app = (github) => internshipApplicationSchema.safeParse({ name: 'Asha', email: 'a@x.com', github }).success;
    expect(app('https://github.com/asha')).toBe(true);
    expect(app('javascript:alert(1)')).toBe(false);
  });
  it('slugifies course names', () => {
    expect(slugify('Full Stack Development & DevOps')).toBe('full-stack-development-and-devops');
    expect(slugify('***')).toBe('item');
  });
});

describe('parseFaq', () => {
  it('splits question/answer blocks and drops incomplete ones', () => {
    expect(parseFaq('Q: Online?\nA: Yes, live.\n\nNo answer here\n\n## Fees?\nPay in two parts.\nOr at once.')).toEqual([
      { q: 'Online?', a: 'Yes, live.' }, { q: 'Fees?', a: 'Pay in two parts.\nOr at once.' },
    ]);
    expect(parseFaq(null)).toEqual([]);
  });
});
