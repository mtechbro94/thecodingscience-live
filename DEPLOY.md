# Deploying the platform and cutting over from the old site

The old Flask site stays live on its current server until the last step of the cutover. Nothing here touches it
until you switch DNS. Its source code was removed from this repo; it remains in git history if you need it.

## What runs

| Process | Image target | Command | Notes |
|---|---|---|---|
| API | `api` | `node apps/api/src/server.js` | Express + Socket.IO on :4000, health check `GET /healthz` |
| Email worker | `api` | `node apps/api/src/worker.js` | Set `WORKER=separate` on the API when this runs |
| Migrations | `api` | `node apps/api/src/db/cli.js migrate` | Run on every release, before the API starts |
| Web | `web` | `react-router-serve ./build/server/index.js` | SSR on :3000; needs `API_ORIGIN` pointing at the API |
| Postgres 16 | — | — | Managed Postgres or the compose service |

Serve web and API from **one origin** (a proxy sends `/api/*`, `/socket.io/*`, `/media/*`, `/healthz`,
`/sitemap.xml`, `/robots.txt` to the API, everything else to web). The session cookie then stays first-party.
`deploy/Caddyfile` does exactly this and also gets TLS certificates automatically.

## Option A: one server with Docker Compose

```bash
cp deploy/.env.production.example deploy/.env.production   # fill in every value
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env.production up -d --build
```

Uploaded files live in the `uploads` volume (or set `STORAGE_DRIVER=r2`). Back up the `pgdata` volume, for
example with a nightly `docker compose exec postgres pg_dump -U tcs tcs | gzip > backup.sql.gz`.

## Option B: a managed host

Create two services from this repo's `Dockerfile` (`--target api` and `--target web`), a worker from the
`api` image with the worker command, and a managed Postgres. Run the migrate command as the release/pre-deploy
step. Put both services behind one domain with path routing as above, or give the API its own subdomain and set
`VITE_API_URL=https://api.example.com/api/v1` as a build arg plus `COOKIE_DOMAIN=.example.com` on the API.

Choosing and paying for a host is your call; nothing in the code is tied to one.

## Option C: Automated CI/CD (GitHub Actions + GHCR)

Every push to `main` runs `.github/workflows/ci.yml` (typecheck, Postgres-backed API/web/shared tests, SSR build, and Docker boot smoke checks) and `.github/workflows/deploy.yml` (builds and pushes `ghcr.io/<owner>/tcs-api` and `ghcr.io/<owner>/tcs-web`).

To enable automatic SSH deployment to your VPS on every push to `main`:

1. Prepare `/opt/thecodingscience/deploy/.env.production` on your server (from `deploy/.env.production.example`) and run `docker compose -f deploy/docker-compose.ghcr.yml --env-file deploy/.env.production up -d postgres`.
2. In your GitHub repository **Settings → Secrets and variables → Actions**:
   - **Secrets**: `DEPLOY_HOST` (server IP/host), `DEPLOY_USER` (SSH user), `DEPLOY_SSH_KEY` (private SSH key).
   - **Variables**: `DEPLOY_ENABLED` = `true`, `SITE_DOMAIN` = `thecodingscience.com` (and optionally `DEPLOY_PATH` = `/opt/thecodingscience`).

## Option D: Hostinger Business (one Node.js web app, external Postgres)

Business plans run Node.js apps but have no PostgreSQL, no Docker and no reverse proxy, so
`apps/api/src/hostinger.js` runs everything in one process: API, server-rendered pages, static files and the
mail queue. It routes paths the way `deploy/Caddyfile` does and runs migrations on every start.

1. **Postgres:** create a project at Supabase (or Neon). In Supabase, open **Connect** and copy the
   **Session pooler** string (port 5432, works over IPv4). Not the direct connection (IPv6 only unless you
   buy the IPv4 add-on) and not the Transaction pooler on 6543 (pg-boss and the session store need session
   semantics). Append `?sslmode=require&uselibpqcompat=true`: the connection is encrypted, and node-postgres
   treats a bare `sslmode=require` as full certificate verification, which commonly fails against Supabase's certificate.
   Hostinger's "Database → Connect → Supabase" wizard sets Supabase API keys, not `DATABASE_URL`, so set
   `DATABASE_URL` by hand.
2. **hPanel → Websites → Node.js app → Import Git repository**, then:
   - Repository: this repo, branch `main`. Root directory: the repository root.
   - Node.js version: 22. Package manager: pnpm (detected from `pnpm-lock.yaml`).
   - Build command: the `build:hostinger` script. Entry file: `apps/api/src/hostinger.cjs` (Hostinger
     loads the entry with `require()`, which fails on `hostinger.js` itself because it uses top-level await).
     Leave the output directory empty if the form allows it.
3. **Environment variables:** everything in `deploy/.env.production.example` except `SITE_DOMAIN` and
   `POSTGRES_PASSWORD`, plus:
   - `DATABASE_URL`: the connection string from step 1.
   - `STORAGE_DRIVER=r2` and the `R2_*` values. Files written to the app folder can be lost on redeploy.
   - `SEED_CONTENT_ON_START=true` for the first deploy only (loads the programmes, team and site defaults),
     then remove it.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters, optionally `ADMIN_NAME`) for the first deploy only:
     the server creates that admin account on start, then you remove both variables.
4. Deploy, open `https://<domain>/healthz` (expect `"status":"ok"`), then follow "Before cutover" below.

Limits of this setup: Business plans don't accept inbound WebSockets, so Socket.IO falls back to HTTP
long-polling; requests are cut off after 120 seconds; and the mail queue only runs while Hostinger keeps the
app process alive. A VPS with Option A has none of these limits.

## Creating the first admin

```bash
export ADMIN_EMAIL=you@example.com
read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD   # typed, not echoed or saved in history
pnpm db:create-admin
# or, on the Docker server:
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env.production run --rm -e ADMIN_EMAIL -e ADMIN_PASSWORD api node apps/api/src/db/cli.js create-admin
```

This creates an admin from `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12 to 72 characters) and optional `ADMIN_NAME`. The
credentials come from the environment, not the command line, so the password stays out of shell history. It
never changes an existing account: an admin with that email is left as is, and a student or trainer with that
email is refused rather than promoted. On Hostinger (Option D) set the same variables for one deploy instead.

## Loading the AI programmes, team and site defaults

After the first migration, run `node apps/api/src/db/cli.js seed-content` (in compose:
`docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env.production run --rm api node apps/api/src/db/cli.js seed-content`).
It adds AI Explorers, AI Innovators and AI Architects with their 18 courses, the 5 team members, the grouped contact numbers, footer social links, and the Hiring For Trainers openings. It is idempotent and never overwrites admin edits.

## Before cutover (can be done days ahead)

1. Deploy to a staging domain (for example `new.thecodingscience.com`) with the production env values.
2. In Google Cloud, add `https://<domain>/api/v1/auth/google/callback` as an authorised redirect URI.
3. In Razorpay, add the webhook `https://<domain>/api/v1/webhooks/razorpay` (events: `payment.captured`, `order.paid`).
4. Rehearse the data import against staging:
   ```bash
   LEGACY_MYSQL_URL=mysql://user:pass@host:3306/db docker compose -f deploy/docker-compose.prod.yml \
     --env-file deploy/.env.production run --rm -e LEGACY_MYSQL_URL -v "$PWD/legacy:/srv/legacy-assets:ro" api \
     node apps/api/src/etl/cli.js --dry-run --images /srv/legacy-assets/images
   ```
   Read the warnings, fix anything in the old data you want fixed, then run the same command without `--dry-run`.
5. Click through staging: sign in as admin, a trainer and a student; open a course; make a test payment in Razorpay test mode.

## Cutover (about 30 minutes)

1. Lower the DNS TTL for the domain to 5 minutes a day before.
2. Put the old site in maintenance mode or stop taking payments for the window.
3. Run the import with `--reset` against production so it has the latest orders and users.
4. Spot-check counts in the import report against MySQL (`SELECT COUNT(*)` on users, courses, enrollments).
5. Point DNS (`@` and `www`) at the new server or host.
6. Check: home page, `/courses`, an old URL such as `/course/1` (should 301 to the slug), `/sitemap.xml`,
   Google sign-in, admin sign-in, and the UPI verify queue (pending UPI payments with a UTR land there).
7. Submit the new `sitemap.xml` in Google Search Console.

## Rollback

DNS still points at the old site until step 5, so before then there is nothing to undo. After step 5, point DNS back
to the old server; MySQL was never written to. Payments taken on the new site during the window are in
Postgres (`payments` table) and need re-entering by hand if you roll back.

## After cutover

Keep the old server and a MySQL dump for a few weeks, then delete `legacy/` (see `legacy/README.md`).
