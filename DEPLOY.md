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

## Loading the AI programmes and the team

After the first migration, run `node apps/api/src/db/cli.js seed-content` (in compose:
`docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env.production run --rm api node apps/api/src/db/cli.js seed-content`).
It adds AI Spark, AI Nexus and AI Venture with their 18 courses, plus the trainer team (add their photos in Admin → Team). It can be re-run safely.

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
