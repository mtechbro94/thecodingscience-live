# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

The Coding Science platform: a pnpm monorepo with a React Router 7 web app, an Express 5 API and Postgres.
`PLATFORM.md` holds the architecture, conventions and data-import notes; `DEPLOY.md` the deployment runbook.

## Commands

```bash
pnpm install
docker compose up -d        # Postgres 16 + Mailpit
pnpm db:migrate && pnpm db:seed
pnpm dev                    # API :4000, web :5173
pnpm test                   # needs a Postgres db whose name ends in _test (TEST_DATABASE_URL)
pnpm typecheck
pnpm --filter @tcs/web build
```

## Layout

```
apps/api/        Express API; one folder per domain in src/modules/ (routes, controller, service, repo, schema)
apps/web/        React Router app; routes in app/routes.js, i18n strings in app/i18n/
packages/shared/ zod schemas, enums, roles/permissions, money helpers (used by api + web)
db/              Knex migrations (append-only) and seeds
deploy/          docker-compose.prod.yml, Caddyfile, .env.production.example
legacy/          Old site images + MySQL schema, for the ETL import only (see legacy/README.md)
```

## Key conventions

- Money is integer paise; convert only with `rupeesToPaise` / `formatINR` from `@tcs/shared`.
- API lists return `{ data, meta }`; errors return `{ error: { code, message, fields? } }`.
- Only `repo.js` files write SQL. Validation schemas live in `packages/shared`.
- Never edit a shipped migration; add a new timestamped one.
- Every public page also exists under `/hi`; keep `en.js` and `hi.js` keys in sync (a test checks).
