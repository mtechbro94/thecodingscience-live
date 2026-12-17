# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The Coding Science platform: a pnpm monorepo (JavaScript ES modules, JSDoc types checked by `tsc --checkJs`).
`PLATFORM.md` has feature notes (auth setup, Hindi, uploads, data import); `DEPLOY.md` is the deployment/cutover runbook.

## Commands

```bash
pnpm install
docker compose up -d                 # Postgres 16 (tcs/tcs) + Mailpit (SMTP :1025, inbox http://localhost:8025)
cp apps/api/.env.example apps/api/.env
pnpm db:migrate && pnpm db:seed      # seed: admin from SEED_ADMIN_*, trainer trainer@example.com / trainer-demo
pnpm dev                             # API :4000 (node --watch), web :5173 (Vite proxies /api, /socket.io, sitemap, robots)
pnpm dev:local                       # no Docker: embedded Postgres in .local/pg (:54329), migrates + seeds on first run, then pnpm dev

pnpm typecheck                       # all packages; web runs `react-router typegen` first
pnpm test                            # shared + api + web
pnpm --filter @tcs/web build

# Single test file / single test
pnpm --filter @tcs/api exec vitest run test/checkout.test.js
pnpm --filter @tcs/api exec vitest run test/checkout.test.js -t "applies coupons"
pnpm --filter @tcs/web exec vitest run test/i18n.test.js
```

API tests hit a real Postgres. `test/global-setup.js` **drops and re-migrates** the database at
`TEST_DATABASE_URL` (default `postgres://tcs:tcs@localhost:5432/tcs_test`) and refuses any name not ending in `_test`.
Create it once with `createdb tcs_test`. Files run serially (`fileParallelism: false`) because they share that db.

There is no linter configured; `pnpm typecheck` is the static check. CI (`.github/workflows/ci.yml`) runs
typecheck, tests and the web build, then builds both Docker targets and boots them.

## Architecture

```
apps/api/        Express 5 API at /api/v1 + Socket.IO + pg-boss worker
apps/web/        React Router 7 framework mode (SSR) + Tailwind v4
packages/shared/ @tcs/shared: zod schemas, enums, roles/permissions, money, slug, upload purposes
db/              Knex migrations + seeds (run through the API package; knex config is apps/api/src/db/knex.js)
deploy/          Production compose (Caddy → web + api + worker + Postgres)
legacy/          Old site's images + MySQL schema, used only by the ETL import (see legacy/README.md)
```

### API (`apps/api/src`)

- **`app.js` `createApp(deps)`** wires the pipeline: helmet → cors → pino → (Razorpay webhook on the raw body,
  before JSON parsing, no session/CSRF) → json → session (connect-pg-simple) → `loadUser` → CSRF → rate limit →
  module routers. External services (`mailer`, `google`, `razorpay`, `storage`) are injected, so tests in
  `test/helpers.js` pass stubs (`memoryMailer`, fake Google, Razorpay with real signatures but stubbed order
  creation, temp-dir storage) and drive the app with supertest via `agentWithCsrf()` / `createUser()`.
- **`server.js`** starts pg-boss (`services/queue.js`), wraps the mailer so email goes through the queue, and
  attaches Socket.IO. With `WORKER=separate` the queue worker runs in `worker.js` instead of in-process.
- **Modules** (`modules/<domain>/`) each export a router factory taking `{ db, ... }`. Most are a single
  `routes.js` that queries Knex directly; larger domains split out `repo.js`/`service.js` (auth, catalog, checkout).
  Handlers are wrapped with `handle()` from `lib/http.js` and just return the response object.
- **Validation:** `validate('body'|'query'|'params', schema)` stores parsed values on `res.locals.body|query|params`
  (Express 5's `req.query` is read-only). Schemas come from `@tcs/shared` so web forms use the same ones.
- **Errors:** throw `AppError(code, message, fields?)` / `notFound()` from `middleware/errors.js`; responses are
  `{ error: { code, message, fields? } }`. Lists return `{ data, meta }` (`lib/paginate.js`).
- **Auth:** server sessions (`tcs.sid`). `GET /auth/me` returns the user and a CSRF token; every non-GET must send
  `X-CSRF-Token`. Guard routes with `requireRole(...)`; ownership/enrolment checks live in the handlers/services.
- **Admin CRUD:** most admin tables are declared as `CrudSpec`s for the generic `modules/admin/crud.js`
  (list/search/sort/create/patch/delete + audit log). PATCH only writes keys the client sent.
- **Realtime:** services call `publish()` / `notify()` from `lib/events.js` after commit; `realtime.js` relays bus
  events to Socket.IO rooms `user:{id}`, `role:admin`, `course:{id}` (handshake authenticated by the session cookie).
- **Hindi content:** `?locale=hi` makes `lib/translate.js` overlay fields from the `translations` table, falling
  back to English per field.
- **ETL:** `etl/` imports the old MySQL site (`db:import-legacy`, `--dry-run`, `--reset`, `--images ../../legacy/images`);
  `transform.js` holds pure row mappers, unit-tested in `test/etl.test.js`.

### Web (`apps/web/app`)

- **`routes.js`** is the route config. Public pages are generated twice by `publicRoutes(id)`: once at `/` and once
  under `/hi` with ids prefixed `hi-`; a file used for several routes needs distinct ids. Old Flask URLs 301 via
  `routes/legacy-redirects.jsx`.
- **Data:** `lib/api.js` is the only fetch wrapper. On the server it calls `API_ORIGIN`, in the browser `/api/v1`
  (or `VITE_API_URL`). It attaches the CSRF token and picks up rotated tokens from login responses.
  Loaders use `load()` (API 404 → route 404) or `loadOr()` (fallback for optional sections) from `lib/loaders.js`.
- **i18n:** UI strings in `i18n/en.js` + `hi.js` (same keys, enforced by a test) via `useI18n()`, which also gives
  `lp(path)` for locale-preserving links. Loaders wrap API paths in `withLocale(path, request)`. Dashboards and
  checkout follow the learner's locale (`learnerLocale()`); trainer/admin/auth screens stay English.
- Imports use the `~` alias for `app/`. Feature logic shared by several routes lives in `features/`, UI in `components/`.

## Conventions

- **Money is integer paise** (`price_paise`, `total_paise`); convert only with `rupeesToPaise` / `formatINR`.
- **Migrations are append-only:** never edit a shipped file in `db/migrations`; add a new timestamped one.
- Bigint ids/counts are parsed to JS numbers (`db/knex.js`). Multi-table writes go through `tx()` / `db.transaction`.
- Uploads: browser gets a presigned PUT (`POST /uploads/presign`), uploads directly, then `POST /uploads/complete`
  records a `media` row; forms send the `mediaId`. Purposes/limits are `UPLOAD_PURPOSES` in `@tcs/shared`.

## Claude Code setup (`.claude/`)

- Hooks: `guard-secrets.mjs` blocks edits to `.env` files and commits that stage live keys or passwords;
  `typecheck.sh` runs `pnpm typecheck` on Stop when JS changed; `session-start.sh` prepares cloud sessions.
- Skills: `add-feature` (end-to-end recipe), `ui-check` (screenshots and design review), `sync-mac` (push to both repos and update the Mac).
- Subagents: `reviewer` (security, correctness and filler code), `design-critic` (no AI-looking UI).
- Working principles: write less code with no filler, design like a professional, plan before code.
