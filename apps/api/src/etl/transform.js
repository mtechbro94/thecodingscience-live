import { rupeesToPaise, slugify } from '@tcs/shared';

/**
 * Pure row mappers from the legacy MySQL schema (database/schema.sql + later ALTERs) to the new
 * Postgres schema. No I/O here, so every rule is unit-tested; legacy.js does the reading and writing.
 * Legacy columns that may be missing on some installs (schema drift) are read defensively.
 */

/** @param {unknown} v */
export const bool = (v) => v === true || v === 1 || v === '1' || (typeof v === 'string' && v.toLowerCase() === 'true');

/** @param {unknown} v */
export const text = (v) => {
  if (v == null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
};

/**
 * Decimal rupees (string or number) → integer paise; blanks become `fallback` (0 by default).
 * @template {number | null} [F=number] @param {unknown} v @param {F} [fallback] @returns {number | F}
 */
export function paise(v, fallback = /** @type {F} */ (0)) {
  if (v == null || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? rupeesToPaise(n) : fallback;
}

/** MySQL DATETIME (local time, no zone) → Date, or null for zero/invalid dates. Legacy times are IST. @param {unknown} v */
export function date(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  const s = String(v);
  if (s.startsWith('0000')) return null;
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s.replace(' ', 'T')}+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A JSON array, newline list or comma list → trimmed, non-empty strings. @param {unknown} v @param {RegExp} [sep] */
export function list(v, sep = /\r?\n|,/) {
  if (v == null || v === '') return [];
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  const s = String(v).trim();
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) return parsed.map((x) => (typeof x === 'string' ? x : x?.title ?? x?.name ?? '')).map((x) => String(x).trim()).filter(Boolean);
    } catch { /* fall through to splitting */ }
  }
  return s.split(sep).map((x) => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
}

/** @param {unknown} v @returns {'beginner' | 'intermediate' | 'advanced' | 'all'} */
export function level(v) {
  const s = String(v ?? '').toLowerCase();
  if (s.includes('begin')) return 'beginner';
  if (s.includes('inter')) return 'intermediate';
  if (s.includes('adv')) return 'advanced';
  return 'all';
}

/** Hands out unique slugs, suffixing -2, -3… on collisions. */
export function slugPool() {
  const used = new Set();
  return (/** @type {unknown} */ want, /** @type {string} */ fallback) => {
    const base = slugify(String(want ?? '')) || fallback;
    let s = base; let n = 2;
    while (used.has(s)) s = `${base}-${n++}`;
    used.add(s);
    return s;
  };
}

/**
 * Legacy `courses.curriculum` (a JSON string in a few shapes) → course_modules rows.
 * Accepts [{title|module|name, lessons|topics|items: [...]}, ...], {"Module": ["lesson", ...]} or ["Module", ...].
 * Anything unparseable becomes a single module of lines.
 * @param {unknown} raw @returns {{ title: string, lessons: { title: string }[] }[]}
 */
export function curriculum(raw) {
  if (raw == null || String(raw).trim() === '') return [];
  /** @type {unknown} */
  let v;
  try { v = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch {
    const lines = list(raw, /\r?\n/);
    return lines.length ? [{ title: 'Curriculum', lessons: lines.map((title) => ({ title })) }] : [];
  }
  const lessonsOf = (/** @type {any} */ x) => list(Array.isArray(x) ? x : typeof x === 'string' ? x : []).map((title) => ({ title }));
  if (Array.isArray(v)) {
    return v.map((m, i) => {
      if (typeof m === 'string') return { title: m.trim(), lessons: [] };
      const o = /** @type {any} */ (m ?? {});
      return { title: String(o.title ?? o.module ?? o.name ?? `Module ${i + 1}`).trim(), lessons: lessonsOf(o.lessons ?? o.topics ?? o.items ?? o.content) };
    }).filter((m) => m.title);
  }
  if (v && typeof v === 'object') return Object.entries(v).map(([title, lessons]) => ({ title: title.trim(), lessons: lessonsOf(lessons) }));
  return [];
}

/** @param {any} r */
export function user(r) {
  const role = ['student', 'trainer', 'admin'].includes(r.role) ? r.role : 'student';
  let hash = text(r.password_hash);
  // Students sign in with Google only now; staff keep their bcrypt hash ($2y$ verifies and is re-hashed on login).
  if (role === 'student') hash = null;
  else if (!hash || !hash.startsWith('$2')) hash = '!reset-required';
  const active = r.is_active == null ? true : bool(r.is_active);
  return {
    row: {
      email: String(r.email ?? '').trim().toLowerCase(),
      name: text(r.name) ?? String(r.email ?? '').split('@')[0],
      phone: text(r.phone),
      role,
      status: active ? 'active' : 'deactivated',
      password_hash: hash,
      google_sub: text(r.gmail_id),
      legacy_id: Number(r.id),
      created_at: date(r.created_at) ?? undefined,
    },
    trainer: role === 'trainer' ? {
      education: text(r.education),
      expertise: list(r.expertise),
      experience_years: r.experience == null || r.experience === '' ? null : Math.max(0, Number(r.experience) || 0),
      bio: text(r.bio),
      is_approved: r.is_approved == null ? true : bool(r.is_approved),
    } : null,
    image: text(r.profile_image),
  };
}

/**
 * One legacy `enrollments` row (an order, payment and enrollment in one) → the three new rows.
 * @param {any} r @param {{ coursePaise: number }} ctx
 */
export function enrollment(r, { coursePaise }) {
  const amount = paise(r.amount_paid, null) ?? coursePaise;
  const method = String(r.payment_method ?? '').toLowerCase().includes('razor') || r.razorpay_payment_id ? 'razorpay' : 'upi';
  const status = String(r.status ?? 'pending');
  const at = date(r.enrolled_at) ?? new Date();
  const verifiedAt = date(r.verified_at);
  const order = {
    item_type: 'course',
    subtotal_paise: amount, discount_paise: 0, total_paise: amount,
    status: status === 'completed' ? 'paid' : status === 'failed' ? 'failed' : status === 'refunded' ? 'refunded' : 'pending',
    created_at: at,
    paid_at: status === 'completed' || status === 'refunded' ? verifiedAt ?? at : null,
  };
  const utr = text(r.utr);
  const payment = {
    method,
    provider_order_id: text(r.razorpay_order_id),
    provider_payment_id: text(r.razorpay_payment_id) ?? (method === 'razorpay' ? text(r.payment_id) : null),
    signature: text(r.razorpay_signature),
    utr: method === 'upi' ? utr : null,
    amount_paise: amount,
    status: status === 'completed' || status === 'refunded' ? (method === 'razorpay' ? 'captured' : 'verified')
      : status === 'failed' ? (method === 'upi' && utr ? 'rejected' : 'failed')
        : method === 'upi' && utr ? 'submitted' : 'created',
    raw: { legacy: { id: Number(r.id), status, notes: text(r.notes), payment_id: text(r.payment_id) } },
    verified_at: status === 'completed' ? verifiedAt : null,
    created_at: at,
  };
  const grant = status === 'completed' || status === 'refunded'
    ? { status: status === 'refunded' ? 'revoked' : 'active', source: 'purchase', enrolled_at: at }
    : null;
  return { order, payment, enrollment: grant };
}

/** @param {any} r */
export function coupon(r) {
  const pct = String(r.discount_type ?? 'percentage').startsWith('percent');
  const value = pct ? Math.min(100, Math.max(1, Math.round(Number(r.discount_value) || 0))) : Math.max(1, paise(r.discount_value, 1));
  return {
    code: String(r.code ?? '').trim().toUpperCase(),
    type: pct ? 'pct' : 'fixed',
    value,
    min_purchase_paise: paise(r.min_purchase),
    max_uses: r.max_uses ? Math.max(1, Number(r.max_uses)) : null,
    valid_from: date(r.valid_from),
    valid_until: date(r.valid_until),
    is_active: r.is_active == null ? true : bool(r.is_active),
    created_at: date(r.created_at) ?? undefined,
  };
}

/** Legacy pending/accepted/rejected → new application status. @param {unknown} s */
export const applicationStatus = (s) => (s === 'accepted' ? 'accepted' : s === 'rejected' ? 'rejected' : 'new');

/** site_settings.value is text; keep JSON values as JSON and everything else as a string. @param {unknown} v */
export function settingValue(v) {
  if (v == null) return null;
  const s = String(v);
  try {
    const parsed = JSON.parse(s);
    return typeof parsed === 'object' ? parsed : s;
  } catch {
    return s;
  }
}

const IMAGE_MIME = /** @type {Record<string, string>} */ ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' });

/** Legacy image reference (filename, assets/images/… path or URL) → file name and MIME, or null. @param {unknown} v */
export function imageRef(v) {
  const s = text(v);
  if (!s || /^https?:\/\//i.test(s)) return null;
  const name = s.replace(/\\/g, '/').split('/').filter(Boolean).pop() ?? '';
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return IMAGE_MIME[ext] ? { name, path: s.replace(/^\/?(assets\/)?(images\/)?/, ''), mime: IMAGE_MIME[ext] } : null;
}
