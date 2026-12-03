# The Coding Science

Website and learning platform for The Coding Science: public course catalog, AI programmes (AI Spark, AI Nexus, AI Venture), blogs, checkout (Razorpay + UPI), and dashboards for students, trainers and admins.

## Stack

- **Web:** React 19 + React Router 7 (SSR) + Tailwind v4 — `apps/web`
- **API:** Node 22 + Express 5, Socket.IO, pg-boss email jobs — `apps/api`
- **Database:** Postgres 16 with Knex migrations — `db`
- **Shared:** zod schemas, enums, money helpers — `packages/shared`

## Quick start

```bash
corepack enable && pnpm install
docker compose up -d                      # Postgres + Mailpit
cp apps/api/.env.example apps/api/.env
pnpm db:migrate && pnpm db:seed
pnpm dev                                  # API :4000, web :5173
```

## Project layout

```text
apps/api/      Express API (/api/v1)
apps/web/      React Router web app
packages/      Shared code used by api + web
db/            Migrations and seeds
deploy/        Production compose file, Caddyfile, env template
legacy/        Old site's images + MySQL schema, kept only for the data import and old image URLs
.github/       CI
```

## Docs

- [PLATFORM.md](PLATFORM.md) — architecture, conventions, tests, data import
- [DEPLOY.md](DEPLOY.md) — deployment and cutover runbook

## License

Private project for The Coding Science.
