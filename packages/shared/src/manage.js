import { z } from 'zod';
import {
  APPLICATION_STATUSES, BLOG_STATUSES, CERTIFICATE_KINDS, COUPON_TYPES, COURSE_LEVELS, ENROLLMENT_STATUSES, INTERNSHIP_CATEGORIES,
  COURSE_MODES, LEAD_SOURCES, LEAD_STAGES, MESSAGE_STATUSES, PUBLISH_STATUSES, REVIEW_STATUSES,
} from './enums.js';
import { ROLES, USER_STATUSES } from './roles.js';

/**
 * Schemas for the student, trainer and admin write endpoints. Admin "update" schemas are the create
 * schema made `.partial()`, so a PATCH only touches the fields it sends.
 */
const text = (max = 200) => z.string().trim().max(max);
const optText = (max = 200) => text(max).optional().or(z.literal('')).transform((v) => v || null);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes').max(100);
const url = z.url({ protocol: /^https?$/, error: 'Enter a full URL (https://…)' }).max(500);
const paise = z.coerce.number().int().min(0).max(10_000_000_00);
const id = z.coerce.number().int().positive();
const list = (max = 30) => z.array(text(200).min(1)).max(max);
/** A media row id from POST /uploads/complete; null clears it. */
const media = id.nullable().optional();

export const idParam = z.object({ id });
export const childParam = z.object({ id, rid: id });

// ---------- Student ----------
export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Pick a rating').max(5),
  body: text(2000).optional().or(z.literal('')),
});

export const progressSchema = z.object({
  recordingId: id,
  done: z.boolean(),
});

// ---------- Trainer (also used by admin) ----------
export const recordingSchema = z.object({
  title: text().min(2, 'Give the recording a title'),
  url,
  provider: z.enum(['youtube', 'vimeo', 'drive', 'zoom', 'other']).default('youtube'),
  position: z.coerce.number().int().min(0).max(10_000).optional(),
});

export const resourceSchema = z.object({
  title: text().min(2, 'Give the resource a title'),
  url: url.optional().or(z.literal('').transform(() => undefined)),
  mediaId: id.optional(),
  fileType: optText(40),
}).refine((r) => r.url || r.mediaId, { path: ['url'], message: 'Add a link or upload a file' });

export const avatarSchema = z.object({ mediaId: id.nullable() });

const when = z.iso.datetime({ offset: true, message: 'Pick a date and time' });

export const batchSchema = z.object({
  name: text(120).min(2, 'Name the batch, e.g. "January evening"'),
  startsAt: when,
  schedule: optText(200),
  mode: z.enum(COURSE_MODES).default('online'),
  seats: z.coerce.number().int().min(1).max(10_000).nullable().optional(),
  meetUrl: url.optional().or(z.literal('')).transform((v) => v || null),
  status: z.enum(['open', 'closed', 'completed']).default('open'),
});

export const sessionSchema = z.object({
  title: text(200).min(2, 'Give the class a title'),
  startsAt: when,
  durationMin: z.coerce.number().int().min(15).max(600).default(120),
  joinUrl: url.optional().or(z.literal('')).transform((v) => v || null),
});

/** Repeat a weekly slot: one session per chosen weekday from startsAt for `weeks` weeks. */
export const sessionSeriesSchema = z.object({
  title: text(200).min(2, 'Give the classes a title'),
  startsAt: when,
  durationMin: z.coerce.number().int().min(15).max(600).default(120),
  weekdays: z.array(z.coerce.number().int().min(0).max(6)).min(1, 'Pick at least one day').max(7),
  weeks: z.coerce.number().int().min(1).max(52),
});

export const certificateIssueSchema = z.object({ userId: id });
export const batchChoiceSchema = z.object({ batchId: id });

export const announcementSchema = z.object({
  title: text().min(2, 'Add a title'),
  body: text(5000).min(2, 'Write the announcement'),
});

export const trainerBlogSchema = z.object({
  title: text().min(4, 'Add a title'),
  excerpt: optText(500),
  contentMd: z.string().max(100_000).default(''),
  submit: z.boolean().optional(),
  coverMediaId: media,
});

// ---------- Admin ----------
export const adminUserCreateSchema = z.object({
  email: z.email('Enter a valid email address').max(254).transform((s) => s.toLowerCase()),
  name: text(120).min(2, 'Enter a name'),
  role: z.enum(ROLES),
  phone: optText(20),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters').optional(),
});
export const adminUserUpdateSchema = z.object({
  name: text(120).min(2).optional(),
  phone: optText(20).optional(),
  role: z.enum(ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters').optional(),
  trainerApproved: z.boolean().optional(),
});

export const courseSchema = z.object({
  title: text().min(3, 'Add a title'),
  slug: slug.optional(),
  summary: optText(500),
  descriptionMd: z.string().max(100_000).optional(),
  duration: optText(60),
  level: z.enum(COURSE_LEVELS).default('all'),
  pricePaise: paise,
  originalPricePaise: paise.nullable().optional(),
  trainerId: id.nullable().optional(),
  status: z.enum(PUBLISH_STATUSES).default('draft'),
  featured: z.boolean().default(false),
  coverMediaId: media,
  outcomes: list().default([]),
  prerequisites: list().default([]),
  tools: list().default([]),
  projects: list().default([]),
  mode: z.enum(COURSE_MODES).default('online'),
  schedule: optText(200),
  nextBatchAt: z.iso.datetime({ offset: true }).nullable().optional().or(z.literal('')).transform((v) => v || null),
  seatsLeft: z.coerce.number().int().min(0).max(10_000).nullable().optional(),
  certificate: z.boolean().default(true),
  faqMd: z.string().max(20_000).optional().or(z.literal('')).transform((v) => v || null),
  audience: list().default([]),
  previewUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
  brochureUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
});

export const modulesSchema = z.object({
  modules: z.array(z.object({ title: text().min(1), lessons: list(100).default([]) })).max(100),
});

export const trackSchema = z.object({
  name: text().min(3, 'Add a name'),
  slug: slug.optional(),
  summary: optText(500),
  description: z.string().max(20_000).optional(),
  duration: optText(60),
  pricePaise: paise,
  originalPricePaise: paise.nullable().optional(),
  badge: optText(40),
  outcomes: list().default([]),
  requirements: list().default([]),
  isFeatured: z.boolean().default(false),
  coverMediaId: media,
  brochureUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
  status: z.enum(PUBLISH_STATUSES).default('draft'),
  sortOrder: z.coerce.number().int().default(0),
});

export const comboSchema = z.object({
  name: text().min(3, 'Add a name'),
  slug: slug.optional(),
  description: z.string().max(20_000).optional(),
  pricePaise: paise,
  originalPricePaise: paise.nullable().optional(),
  badge: optText(40),
  status: z.enum(PUBLISH_STATUSES).default('draft'),
  sortOrder: z.coerce.number().int().default(0),
});

/** Ordered course list for a track or combo. */
export const courseListSchema = z.object({
  courses: z.array(z.object({ courseId: id, isRequired: z.boolean().default(true) })).max(50),
});

export const adminBlogSchema = z.object({
  title: text().min(4, 'Add a title'),
  slug: slug.optional(),
  excerpt: optText(500),
  contentMd: z.string().max(100_000).default(''),
  status: z.enum(BLOG_STATUSES).default('draft'),
  coverMediaId: media,
});

export const couponBaseSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,40}$/, 'Use 3–40 letters, numbers, - or _'),
  type: z.enum(COUPON_TYPES),
  value: z.coerce.number().int().positive(),
  minPurchasePaise: paise.default(0),
  maxUses: z.coerce.number().int().positive().nullable().optional(),
  validFrom: z.coerce.date().nullable().optional(),
  validUntil: z.coerce.date().nullable().optional(),
  isActive: z.boolean().default(true),
});
export const couponSchema = couponBaseSchema.refine((c) => c.type !== 'pct' || c.value <= 100, { path: ['value'], message: 'A percentage cannot be over 100' });

export const internshipSchema = z.object({
  title: text().min(3, 'Add a title'),
  description: z.string().max(20_000).optional(),
  duration: optText(60),
  skills: list().default([]),
  category: z.enum(INTERNSHIP_CATEGORIES).default('industrial'),
  externalFormUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
  isActive: z.boolean().default(true),
});

export const workshopSchema = z.object({
  title: text().min(3, 'Add a title'),
  description: z.string().max(20_000).optional(),
  posterMediaId: media,
  eventDate: optText(120),
  timeSlot: optText(120),
  mode: optText(120),
  feeLabel: optText(60),
  registrationUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const positionSchema = z.object({
  title: text().min(3, 'Add a title'),
  description: z.string().max(20_000).optional(),
  expertiseRequired: optText(500),
  minExperience: z.coerce.number().int().min(0).max(60).nullable().optional(),
  location: optText(120),
  employmentType: optText(60),
  stipendInfo: optText(200),
  applicationUrl: url.nullable().optional().or(z.literal('').transform(() => null)),
  isActive: z.boolean().default(true),
});

export const storySchema = z.object({
  name: text(120).min(2, 'Enter a name'),
  title: optText(200),
  body: text(3000).min(10, 'Write at least 10 characters'),
  rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  photoMediaId: media,
});

export const teamMemberSchema = z.object({
  name: text(120).min(2, 'Enter a name'),
  slug: slug.optional(),
  specialization: optText(120),
  expertise: list().default([]),
  userId: id.nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  photoMediaId: media,
});

export const trainerProfileSchema = z.object({
  specialization: optText(120),
  education: optText(300),
  experienceYears: z.coerce.number().int().min(0).max(60).nullable().optional(),
  bio: z.string().trim().max(3000).optional().or(z.literal('')).transform((v) => v || null),
  expertise: list(30).default([]),
});

export const paymentDecisionSchema = z.object({
  action: z.enum(['verify', 'reject']),
  note: text(500).optional(),
});

export const enrollmentGrantSchema = z.object({ userId: id, courseId: id });
export const enrollmentPatchSchema = z.object({ status: z.enum(ENROLLMENT_STATUSES) });
export const applicationPatchSchema = z.object({ kind: z.enum(['internship', 'trainer']), status: z.enum(APPLICATION_STATUSES) });
export const messagePatchSchema = z.object({ status: z.enum(MESSAGE_STATUSES) });
export const reviewPatchSchema = z.object({ status: z.enum(REVIEW_STATUSES) });
export const unclaimedPaymentSchema = z.object({
  utr: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{10,22}$/, 'Enter the UTR from the bank statement'),
  amountPaise: z.coerce.number().int().positive(),
  sender: optText(200),
});

export const contentPutSchema = z.object({
  blocks: z.record(z.string().regex(/^[A-Za-z0-9_.-]{1,60}$/), z.unknown()),
});
export const settingsPutSchema = z.record(z.string().regex(/^[a-z0-9_]{1,60}$/), z.unknown());

// ---- Demo-lead pipeline (admin) ----
const optWhen = when.nullable().optional().or(z.literal('')).transform((v) => v || null);
const leadPhone = z.string().trim().regex(/^[+0-9 ()-]{7,20}$/, 'Enter a valid phone number');

/** A lead added by hand (phone call, WhatsApp, walk-in). Needs an email or a phone number. */
export const leadCreateSchema = z.object({
  name: text(120).min(2, 'Enter a name'),
  email: z.email('Enter a valid email').max(254).optional().or(z.literal('')).transform((v) => v?.toLowerCase() || null),
  phone: leadPhone.optional().or(z.literal('')).transform((v) => v || null),
  courseId: id.nullable().optional(),
  source: z.enum(LEAD_SOURCES).default('phone'),
  preferredTime: optText(120),
  message: optText(2000),
}).refine((v) => v.email || v.phone, { message: 'Add an email or a phone number', path: ['phone'] });

/** Stage moves and scheduling. Moving to "lost" needs a reason (checked against the saved one too). */
export const leadPatchSchema = z.object({
  stage: z.enum(LEAD_STAGES).optional(),
  demoAt: optWhen,
  followUpAt: optWhen,
  assignedTo: id.nullable().optional(),
  courseId: id.nullable().optional(),
  lostReason: optText(300),
});

export const leadNoteSchema = z.object({ body: text(2000).min(1, 'Write a note') });

const optDate = z.union([
  z.iso.datetime({ offset: true }),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
]).nullable().optional().or(z.literal('')).transform((v) => v || null);

// ---- Certificates (5 template types) ----
export const adminCertificateSchema = z.object({
  kind: z.enum(CERTIFICATE_KINDS).default('course'),
  name: text(120).min(2, 'Enter recipient name'),
  title: text(200).min(2, 'Enter a course, program, role, or event title'),
  userId: id.nullable().optional(),
  courseId: id.nullable().optional(),
  trackId: id.nullable().optional(),
  trackLabel: optText(120),
  domain: optText(160),
  period: optText(160),
  venue: optText(160),
  issuedAt: optDate,
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{6,32}$/, 'Use 6–32 letters, numbers, or -').optional().or(z.literal('')).transform((v) => v || undefined),
});
