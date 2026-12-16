/** Postgres enum values, mirrored here so API + web validate against the same lists. */
export const COURSE_MODES = /** @type {const} */ (['online', 'offline', 'hybrid']);
export const COURSE_LEVELS = /** @type {const} */ (['beginner', 'intermediate', 'advanced', 'all']);
export const PUBLISH_STATUSES = /** @type {const} */ (['draft', 'published', 'archived']);
export const BLOG_STATUSES = /** @type {const} */ (['draft', 'review', 'published']);
export const ORDER_STATUSES = /** @type {const} */ (['pending', 'paid', 'failed', 'cancelled', 'refunded']);
export const ORDER_ITEM_TYPES = /** @type {const} */ (['course', 'career_track', 'combo']);
export const PAYMENT_METHODS = /** @type {const} */ (['razorpay', 'upi']);
export const PAYMENT_STATUSES = /** @type {const} */ (['created', 'submitted', 'captured', 'verified', 'rejected', 'failed']);
export const ENROLLMENT_STATUSES = /** @type {const} */ (['active', 'revoked']);
export const COUPON_TYPES = /** @type {const} */ (['pct', 'fixed']);
export const REVIEW_STATUSES = /** @type {const} */ (['pending', 'approved', 'rejected']);
export const APPLICATION_STATUSES = /** @type {const} */ (['new', 'shortlisted', 'accepted', 'rejected']);
export const MESSAGE_STATUSES = /** @type {const} */ (['new', 'read', 'replied']);
/** Demo-lead pipeline, in order. enrolled and lost are closed stages. */
export const LEAD_STAGES = /** @type {const} */ (['new', 'contacted', 'demo_scheduled', 'demo_done', 'enrolled', 'lost']);
export const LEAD_OPEN_STAGES = /** @type {const} */ (['new', 'contacted', 'demo_scheduled', 'demo_done']);
export const LEAD_SOURCES = /** @type {const} */ (['demo_form', 'phone', 'whatsapp', 'walk_in', 'referral', 'other']);
export const INTERNSHIP_CATEGORIES = /** @type {const} */ (['teaching', 'industrial']);
export const CERTIFICATE_KINDS = /** @type {const} */ (['course', 'internship', 'program', 'appreciation', 'participation']);
export const LOCALES = /** @type {const} */ (['en', 'hi']);
export const DEFAULT_LOCALE = 'en';

/** @typedef {(typeof ORDER_ITEM_TYPES)[number]} OrderItemType */
/** @typedef {(typeof CERTIFICATE_KINDS)[number]} CertificateKind */
/** @typedef {(typeof LOCALES)[number]} Locale */
