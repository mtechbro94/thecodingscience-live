import { z } from 'zod';

/** Request schemas shared by react-hook-form on the web and zod validation on the API. */
const email = z.email('Enter a valid email address').max(254).transform((s) => s.toLowerCase());
const phone = z.string().trim().regex(/^[+0-9 ()-]{7,20}$/, 'Enter a valid phone number');

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email,
  phone: phone.optional().or(z.literal('')),
  subject: z.string().trim().max(200).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(5000),
});

/** "Book a free demo class" on a course page. */
export const demoRequestSchema = z.object({
  courseSlug: z.string().trim().min(1).max(100),
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email,
  phone,
  preferredTime: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
});

/** "Question\nAnswer…" blocks separated by blank lines → [{ q, a }]. @param {string | null | undefined} md */
export function parseFaq(md) {
  if (!md) return [];
  return md.split(/\r?\n\s*\r?\n/).map((block) => {
    const [q, ...rest] = block.trim().split(/\r?\n/);
    return { q: (q ?? '').replace(/^(Q[:.]|#+)\s*/i, '').trim(), a: rest.join('\n').replace(/^A[:.]\s*/i, '').trim() };
  }).filter((f) => f.q && f.a);
}

export const newsletterSchema = z.object({ email });

export const passwordLoginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
});

export const otpVerifySchema = z.object({ code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code') });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'This reset link is invalid').max(200),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: phone.optional().or(z.literal('')),
  locale: z.enum(['en', 'hi']).optional(),
});

/** What is being bought. The server always prices it; the client never sends an amount. */
export const checkoutItemSchema = z.object({
  itemType: z.enum(['course', 'career_track', 'combo']),
  slug: z.string().regex(/^[a-z0-9-]{1,100}$/),
  couponCode: z.string().trim().toUpperCase().max(40).optional().or(z.literal('')),
});

export const createOrderSchema = checkoutItemSchema.extend({
  method: z.enum(['razorpay', 'upi']),
  /** The batch to join, for a course that has open batches. */
  batchId: z.coerce.number().int().positive().optional(),
});

export const razorpayVerifySchema = z.object({
  orderId: z.coerce.number().int().positive(),
  razorpayOrderId: z.string().min(1).max(100),
  razorpayPaymentId: z.string().min(1).max(100),
  razorpaySignature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const upiSubmitSchema = z.object({
  utr: z.string().trim().regex(/^[A-Za-z0-9]{10,22}$/, 'Enter the 12-digit UTR / reference number'),
});

const url = z.url({ protocol: /^https?$/, error: 'Enter a full URL (https://…)' }).max(500);
const optionalUrl = url.optional().or(z.literal(''));

export const internshipApplicationSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email,
  phone: phone.optional().or(z.literal('')),
  college: z.string().trim().max(200).optional().or(z.literal('')),
  year: z.string().trim().max(40).optional().or(z.literal('')),
  skills: z.string().trim().max(1000).optional().or(z.literal('')),
  github: optionalUrl,
  linkedin: optionalUrl,
  coverLetter: z.string().trim().max(5000).optional().or(z.literal('')),
  resumeMediaId: z.coerce.number().int().positive().optional(),
});

export const trainerApplicationSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(120),
  email,
  phone: phone.optional().or(z.literal('')),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
  education: z.string().trim().max(300).optional().or(z.literal('')),
  expertise: z.string().trim().max(1000).optional().or(z.literal('')),
  portfolioUrl: optionalUrl,
  coverLetter: z.string().trim().max(5000).optional().or(z.literal('')),
  resumeMediaId: z.coerce.number().int().positive().optional(),
});
