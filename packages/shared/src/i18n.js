import { z } from 'zod';

/**
 * Content that admins can translate, per entity type: the DB columns that get a Hindi version in
 * the `translations` table. The API overlays them on public reads; missing ones fall back to English.
 */
export const TRANSLATABLE = /** @type {const} */ ({
  course: ['title', 'summary', 'description_md', 'duration', 'schedule', 'faq_md'],
  track: ['name', 'summary', 'description', 'duration', 'badge'],
  combo: ['name', 'description', 'badge'],
  blog: ['title', 'excerpt', 'content_md'],
  story: ['title', 'body'],
  internship: ['title', 'description', 'duration'],
  position: ['title', 'description', 'expertise_required', 'location', 'employment_type', 'stipend_info'],
});

/** @typedef {keyof typeof TRANSLATABLE} TranslatableType */

export const TRANSLATABLE_TYPES = /** @type {TranslatableType[]} */ (Object.keys(TRANSLATABLE));

export const translationParams = z.object({
  type: z.enum(/** @type {[TranslatableType, ...TranslatableType[]]} */ (TRANSLATABLE_TYPES)),
  id: z.coerce.number().int().positive(),
});

/** PUT body: field → text. An empty string removes that field's translation. */
export const translationPutSchema = z.object({
  locale: z.enum(['hi']).default('hi'),
  fields: z.record(z.string(), z.string().max(100_000)),
});
