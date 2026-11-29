# The Coding Science — new platform

This is the rebuild described in the **Website Redesign Architecture** (React + Tailwind, Express, Postgres).
It lives beside the legacy Flask app (`app/`, `database/`, `run.py`), which keeps running unchanged until cutover.

## Layout

```
apps/
  api/        Node 22 + Express 5 REST API (/api/v1), sessions in Postgres, Socket.IO
  web/        React 19 + React Router 7 (framework mode, SSR/prerender) + Tailwind v4
packages/
  shared/     zod schemas, enums, role/permission map, money helpers (shared by api + web)
db/
  migrations/ Knex migrations (full schema, architecture §7)
  seeds/      Idempotent dev/staging seed data
```

Language: JavaScript (ES modules) with JSDoc types, checked by `tsc --checkJs` (`pnpm typecheck`).

## Run it locally

```bash
corepack enable                 # provides pnpm
pnpm install
docker compose up -d            # Postgres 16 on :5432 and Mailpit on :8025 (or use a local Postgres)
cp apps/api/.env.example apps/api/.env
pnpm db:migrate && pnpm db:seed # seeds an admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
pnpm dev                        # API on :4000, web on :5173 (proxies /api to the API)
```

Tests need a database whose name ends in `_test` (the suite resets it):

```bash
createdb tcs_test               # or: docker compose exec postgres createdb -U tcs tcs_test
pnpm test                       # shared + api (real Postgres) + web
pnpm typecheck
```

## Conventions

- **Money** is integer paise everywhere (`price_paise`, `total_paise`). Convert only with `rupeesToPaise` / `formatINR` from `@tcs/shared`.
- **API responses**: lists return `{ data, meta }`, errors return `{ error: { code, message, fields? } }` (see `apps/api/src/middleware/errors.js`).
- **Validation**: zod schemas live in `packages/shared` and are used by both the web forms and `validate()` on the API. Parsed values are on `res.locals.body|query|params`.
- **Auth**: server sessions (`tcs.sid` cookie, httpOnly, SameSite=Lax). `GET /api/v1/auth/me` returns the user and a CSRF token; every non-GET call sends it as `X-CSRF-Token`.
- **Guards**: `requireRole('admin')` etc. on routes, plus resource checks (owns course, is enrolled) in services.
- **API modules**: one folder per domain under `apps/api/src/modules/` with `routes.js`, `controller.js`, `service.js`, `repo.js`, `schema.js`. Only `repo.js` writes SQL.
- **Migrations** are append-only: never edit one that has shipped; add a new timestamped file.

## Build phases

| Phase | Scope | Status |
|---|---|---|
| 1 · Foundation | Monorepo, API skeleton, web skeleton, full Postgres schema, CI | ✅ |
| 3a · Auth | Google OAuth (students), trainer password + OTP, admin login, password reset | next |
| 3b · Catalog | Courses, tracks, combos, blogs, search, public forms, sitemap, id→slug 301s | |
| 3c · Checkout | Quote, orders, Razorpay verify + webhook, UPI QR + UTR matching | |
| 3d · Dashboards API | Student, trainer and admin endpoints, audit log | |
| 4 · Frontend | Public pages, auth, checkout, dashboards, admin resource tables | |
| Platform | CMS blocks, i18n (en/hi), realtime, uploads, email jobs, MySQL → Postgres ETL | |

## Open decisions (defaults in use)

From the architecture's "Decisions needed": React Router framework mode · Knex · English + Hindi ·
Google-only student login · UPI manual flow kept beside Razorpay · recordings as external links ·
managed hosting · current indigo brand. No paid service is set up; Razorpay, Google, Resend and R2
run on env placeholders until keys are provided.
