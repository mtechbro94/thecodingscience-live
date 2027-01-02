import { z } from 'zod';
import { idParam, listQuery } from '@tcs/shared';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../middleware/errors.js';
import { handle } from '../../lib/http.js';
import { escapeLike, paginate, sortSpec } from '../../lib/paginate.js';
import { audit } from '../../lib/audit.js';

/**
 * Pick a slug that is free in `table`, appending -2, -3… on collision.
 * @param {import('knex').Knex} db @param {string} table @param {string} base @param {number} [exceptId]
 */
export async function uniqueSlug(db, table, base, exceptId) {
  const taken = new Set(await db(table)
    .where((q) => q.where('slug', base).orWhere('slug', 'like', `${base}-%`))
    .modify((q) => { if (exceptId) q.whereNot('id', exceptId); })
    .pluck('slug'));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Keep only the keys the client actually sent (a PATCH must not reset fields to their defaults). */
export function sentOnly(/** @type {Record<string, unknown>} */ parsed, /** @type {unknown} */ raw) {
  const sent = raw && typeof raw === 'object' ? Object.keys(raw) : [];
  return Object.fromEntries(Object.entries(parsed).filter(([k]) => sent.includes(k)));
}

/** @typedef {{ db: import('knex').Knex, actorId: number, id?: number, existing?: any }} WriteCtx */

/**
 * @typedef {object} CrudSpec
 * @property {string} path            e.g. '/admin/coupons'
 * @property {string} table
 * @property {string[]} columns        columns returned (list + detail)
 * @property {import('zod').ZodObject<any>} schema   create schema (plain object; PATCH uses .partial())
 * @property {import('zod').ZodType} [createSchema]   override for POST (e.g. with refinements)
 * @property {(body: Record<string, any>, ctx: WriteCtx) => Promise<Record<string, unknown>> | Record<string, unknown>} toRow  camelCase input → DB row
 * @property {(row: any, body: Record<string, any>, ctx: WriteCtx) => Promise<void>} [afterWrite]  side effects after a create/update
 * @property {(string | import('knex').Knex.Raw)[]} [listExtras]  computed columns for the list view only
 * @property {string[]} [search]       columns matched by ?q= (ILIKE)
 * @property {Record<string, import('zod').ZodType>} [filters]  extra ?query filters (column = value)
 * @property {Record<string, string>} [sort]  public sort name → column
 * @property {[string, 'asc'|'desc']} [defaultSort]
 * @property {(id: number, db: import('knex').Knex) => Promise<Record<string, unknown>>} [detail]  extra fields on GET /:id
 * @property {boolean} [noDelete]
 */

/**
 * Register list / get / create / update / delete for one table, with audit on every write.
 * The router must already be behind requireRole('admin').
 * @param {import('express').Router} r @param {import('knex').Knex} db @param {CrudSpec} spec
 */
export function crud(r, db, spec) {
  const entity = spec.table;
  const listSchema = listQuery.extend(spec.filters ?? {});

  r.get(spec.path, validate('query', listSchema), handle(async (_req, res) => {
    const query = res.locals.query;
    const base = db(spec.table);
    if (query.q && spec.search?.length) {
      const qEsc = escapeLike(query.q);
      base.where((w) => { for (const col of spec.search ?? []) w.orWhereRaw(`${col}::text ilike ?`, [`%${qEsc}%`]); });
    }
    for (const key of Object.keys(spec.filters ?? {})) {
      if (query[key] !== undefined) base.where(key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), query[key]);
    }
    const [col, dir] = sortSpec(query.sort, spec.sort ?? { created: 'created_at', id: 'id' }, spec.defaultSort ?? ['id', 'desc']);
    return paginate(base, query, (q) => q.select([...spec.columns, ...(spec.listExtras ?? [])]).orderBy(col, dir));
  }));

  r.get(`${spec.path}/:id`, validate('params', idParam), handle(async (_req, res) => {
    const row = await db(spec.table).where({ id: res.locals.params.id }).first(spec.columns);
    if (!row) throw notFound();
    return { data: { ...row, ...(spec.detail ? await spec.detail(row.id, db) : {}) } };
  }));

  r.post(spec.path, validate('body', spec.createSchema ?? spec.schema), handle(async (_req, res) => {
    const ctx = { db, actorId: res.locals.user.id };
    const row = await spec.toRow(res.locals.body, ctx);
    const [created] = await db(spec.table).insert(row).returning(spec.columns);
    await spec.afterWrite?.(created, res.locals.body, ctx);
    await audit(db, { actorId: res.locals.user.id, action: `${entity}.create`, entity, entityId: created.id, diff: res.locals.body });
    res.status(201);
    return { data: created };
  }));

  r.patch(`${spec.path}/:id`, validate('params', idParam), validate('body', spec.schema.partial()), handle(async (req, res) => {
    const id = res.locals.params.id;
    const existing = await db(spec.table).where({ id }).first();
    if (!existing) throw notFound();
    const body = sentOnly(res.locals.body, req.body);
    const ctx = { db, actorId: res.locals.user.id, id, existing };
    const patch = await spec.toRow(body, ctx);
    const [updated] = Object.keys(patch).length
      ? await db(spec.table).where({ id }).update(patch).returning(spec.columns)
      : [await db(spec.table).where({ id }).first(spec.columns)];
    await spec.afterWrite?.(updated, body, ctx);
    await audit(db, { actorId: res.locals.user.id, action: `${entity}.update`, entity, entityId: id, diff: body });
    return { data: updated };
  }));

  if (!spec.noDelete) {
    r.delete(`${spec.path}/:id`, validate('params', idParam), handle(async (_req, res) => {
      const id = res.locals.params.id;
      const n = await db(spec.table).where({ id }).del();
      if (!n) throw notFound();
      await audit(db, { actorId: res.locals.user.id, action: `${entity}.delete`, entity, entityId: id });
      res.status(204).end();
    }));
  }
}

/**
 * Map camelCase body keys to snake_case columns, skipping undefined.
 * @param {Record<string, unknown>} body @param {Record<string, string>} [rename]  explicit overrides
 */
export function columnsFrom(body, rename = {}) {
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, v] of Object.entries(body)) {
    if (v === undefined) continue;
    out[rename[k] ?? k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)] = v;
  }
  return out;
}

export const boolFilter = z.stringbool().optional();
