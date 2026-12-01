import { z } from 'zod';

/** Every list endpoint accepts these and returns { data, meta }. */
export const listQuery = z.object({
  q: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().regex(/^-?[a-z_]+$/).optional(),
});
/** @typedef {z.infer<typeof listQuery>} ListQuery */

/** @typedef {{ page: number, limit: number, total: number, pages: number }} ListMeta */
/** @template T @typedef {{ data: T[], meta: ListMeta }} ListResponse */

export const ERROR_CODES = /** @type {const} */ ([
  'bad_request', 'validation_failed', 'unauthenticated', 'forbidden', 'not_found',
  'conflict', 'rate_limited', 'csrf_invalid', 'internal',
]);
/** @typedef {(typeof ERROR_CODES)[number]} ErrorCode */
/** @typedef {{ error: { code: ErrorCode, message: string, fields?: Record<string, string[]> } }} ApiError */
