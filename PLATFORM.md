# The Coding Science — new platform

Built per the **Website Redesign Architecture** (React + Tailwind, Express, Postgres). It replaces the old
Flask/MySQL site; the old images and MySQL schema are kept in `legacy/` for the data import only.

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
| 3a · Auth | Google OAuth (students), trainer password + OTP, admin login, password reset, login pages, role-guarded dashboard shells | ✅ |
| 3b · Catalog | Courses, tracks, combos, blogs, search, public forms, sitemap, id→slug 301s, all public pages | ✅ |
| 3c · Checkout | Quote, orders, Razorpay verify + webhook, UPI QR + UTR matching | ✅ |
| 3d · Dashboards API | Student (`/me/*`), trainer (`/trainer/*`) and admin (`/admin/*`) endpoints, generic admin CRUD, UPI verify queue, CMS + settings, audit log | ✅ |
| 4 · Frontend | Public pages, auth, checkout; student course space (player, progress, reviews), trainer course + blog tools, admin overview, UPI queue, orders, generic resource tables with drawer editors, inbox, CMS, settings, audit log | ✅ |
| Platform · realtime | Socket.IO relay on the session cookie, rooms per user/role/course, notification bell, live admin queues | ✅ |
| Platform · email jobs | pg-boss `email` queue with retries, en/hi templates, inline or separate worker (`WORKER=separate`, `pnpm --filter api worker`) | ✅ |
| Platform · uploads | Presigned uploads to local disk or R2, `media` rows, avatars, covers, story photos, course files, private résumés with signed links | ✅ |
| Platform · Hindi | `/hi/…` versions of every public page, i18next UI strings (`apps/web/app/i18n`), hreflang + canonical, `?locale=hi` API overlay from `translations` with English fallback, admin "Hindi version" editors | ✅ |
| Platform · ETL | MySQL → Postgres import (`db:import-legacy`), dry run, re-runnable with `--reset`, image copy | ✅ |

## Auth setup notes

- **Google (students):** create an OAuth client and register `${API_ORIGIN}/api/v1/auth/google/callback` as the redirect URI
  (locally `http://localhost:4000/api/v1/auth/google/callback`). Put the id/secret in `apps/api/.env`.
- **Trainer OTP and reset emails** go to SMTP. Locally that's Mailpit (`docker compose up`, inbox at http://localhost:8025).
- **Seeded logins (dev only):** admin from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`; trainer `trainer@example.com` / `trainer-demo`.
- In production the web app reaches the API at `VITE_API_URL` (e.g. `https://api.thecodingscience.com/api/v1`) with
  `COOKIE_DOMAIN=.thecodingscience.com`; in dev Vite proxies `/api` so everything is same-origin.

## Hindi (i18n)

English has no prefix; every public page also exists under `/hi` (registered twice in `app/routes.js`).
UI text comes from `app/i18n/en.js` and `hi.js` (same keys; a test checks they match) through `useI18n()`,
which also gives `lp(path)` to keep links in the current language. Loaders wrap API paths in
`withLocale(path, request)` so the API overlays Hindi fields from the `translations` table, falling back to
English per field. Admins fill those in from the "Hindi version" panel on courses, tracks, combos, posts,
internships, positions and stories.

The student dashboard follows the language on the learner's profile, and checkout follows the language they
were last reading on the public site (`learnerLocale()`, stored by `SiteLayout`), falling back to the profile.
Both wrap their pages in an `I18nextProvider`; `useI18n()` reads the nearest one, so trainer, admin and auth
screens (which have none) stay English. Checkout item titles come back in Hindi when one is saved.

## Importing the live MySQL data

```bash
LEGACY_MYSQL_URL=mysql://user:pass@host:3306/db pnpm --filter @tcs/api db:import-legacy -- --dry-run
LEGACY_MYSQL_URL=... pnpm --filter @tcs/api db:import-legacy -- --images ../../legacy/images
```

It runs in one transaction and prints counts, skipped rows and warnings. `--dry-run` rolls back at the end;
`--reset` replaces earlier imported data (users are kept and matched by email). Mapping notes:
each old `enrollments` row becomes an order, a payment and (if paid) an enrollment; prices become paise;
students lose their password hash (Google sign-in only), staff keep theirs (`$2y$` verifies and is re-hashed on
login); duplicate emails merge into one account; pending UPI payments with a UTR land in the verify queue;
contact messages arrive as "read". Résumé files and old coupon use counts are not carried over (the report
says so). Old MySQL times are read as IST.

## Uploads

The browser asks `POST /uploads/presign` for a signed PUT, uploads the file straight to storage, then calls
`POST /uploads/complete` to record a `media` row. Forms send the returned `mediaId`. Purposes, size limits and
allowed types live in `UPLOAD_PURPOSES` (`packages/shared/src/uploads.js`). `STORAGE_DRIVER=local` writes to
`UPLOAD_DIR` (default `apps/api/uploads/`, served at `/media/public/*`); set `STORAGE_DRIVER=r2` plus the `R2_*`
variables for Cloudflare R2. Résumés are private: admins open them through `GET /media/:id/url`, which signs a
5-minute link.

## Open decisions (defaults in use)

From the architecture's "Decisions needed": React Router framework mode · Knex · English + Hindi ·
Google-only student login · UPI manual flow kept beside Razorpay · recordings as external links ·
managed hosting · current indigo brand. No paid service is set up; Razorpay, Google, Resend and R2
run on env placeholders until keys are provided.

## Course pages, leads and legal pages

- Courses carry outcomes, prerequisites, tools, projects, class mode, schedule, next batch date, seats left,
  a certificate flag and an FAQ (`faq_md`: question on the first line, answer below, blank line between;
  `parseFaq()` turns it into the page's FAQ section and FAQPage JSON-LD). Admins edit them on the course page.
  A past batch date is hidden automatically.
- "Book a free demo class" posts to `POST /demo-requests`; requests land in the admin inbox as `kind = 'demo'`
  with the course and preferred time, and alert `ADMIN_ALERT_EMAIL`.
- `/privacy`, `/terms`, `/refund-policy` (and `/hi/…`) are in `routes/public/legal.jsx`, filled with
  `company_name`, `support_email`/`contact_email` and `address` from settings. Review the refund windows before launch.
- The WhatsApp button uses the `whatsapp_number` setting, falling back to `contact_phone`.
- The home stats strip shows only from 100 active students (`STATS_MIN_STUDENTS` in `home.jsx`).

## Batches, live classes and certificates

- **Batches** (`course_batches`): several per course, each with a start date, schedule, mode, seat limit, a class link
  (`meet_url`) and a status (open, closed, completed). Staff manage them in the course workspace, under the
  **Batches & classes** tab (admin `/admin/courses/:id`, trainer `/trainer/courses/:id`). Open batches that started
  no more than 7 days ago appear on the course page and at checkout. If a course has an open batch with seats left,
  checkout requires a `batchId`; seats are checked under a row lock. A student enrolled without a batch (free
  grant, bundle, import) picks one on their course page, once (`PUT /me/courses/:id/batch`).
- **Live classes** (`class_sessions`): add one class or a weekly series (chosen weekdays at the same IST time for N
  weeks). Students see upcoming classes on their dashboard and course page. The join link (the class's own link,
  or else the batch link) is sent only from 15 minutes before start until the end (`JOIN_EARLY_MIN`).
- **Reminders**: the `class-reminders` pg-boss job runs every 5 minutes and sends an email plus an in-app
  notification for classes starting within the hour. Each class is reminded once (`reminder_sent_at`).
- **Certificates** (`certificates`): issued automatically when a student marks every recording watched (if the
  course has "Certificate on completion" ticked), or by staff from the **Students** tab, where they can also revoke
  and re-issue. Codes look like `TCS-ABCD-EFGH`. The public page `/verify/:code` shows whether a certificate is
  valid and lets the student save it as a PDF (print to PDF, A4 landscape) or add it to LinkedIn.
- The older single "Next batch starts" and "Seats left" course fields remain as a fallback for courses without batches.

## Marketing pages and images

- Courses also carry `original_price_paise` (shown struck through with "Save ₹…" when higher than the price),
  `audience` ("Who this course is for") and `preview_url` (YouTube/Vimeo/Drive links embed via `lib/embed.js`;
  other links open in a new tab). Cards show the earliest upcoming open batch (`next_open_batch_at`) or `next_batch_at`.
- Stock photos live in `apps/web/public/images/` at 960 and 1920px WebP (credits and Unsplash ids in `CREDITS.md`),
  rendered with `<Photo name>`. Posts without a cover rotate through `POST_COVERS`; courses without one get a
  branded panel. Replace stock with real class photos when available.
- Icons come from `lucide-react`; the hero's rating line appears from 10 approved reviews (`/stats/public`).

## EMI and calendar invites

- **EMI** is handled inside Razorpay Checkout (card EMI, cardless EMI, Pay Later) once enabled in the Razorpay
  dashboard; the platform only advertises it. Settings `emi_enabled` (`true`) and optional `emi_no_cost_months`
  (2–24, only when a no-cost offer is live in Razorpay) drive `emiOffer()` in `@tcs/shared`, shown on course pages
  and on the Razorpay option at checkout for amounts from ₹3,000 (`EMI_MIN_PAISE`). `/checkout/options` returns them.
- **Add to calendar:** upcoming classes in the student dashboard offer a Google Calendar link and an `.ics` file
  (`app/lib/calendar.js`), built in the browser. Events link to the course dashboard (the join link only exists
  inside the join window) and carry a 15-minute alarm. Email and in-app reminders already go out an hour before.

## Demo-lead pipeline

- Demo-class requests create `leads` (no longer contact messages); a repeat request from an open lead for the
  same course goes on its timeline instead. Admins also add leads by hand (phone, WhatsApp, walk-in, referral).
- Stages: `new → contacted → demo_scheduled → demo_done → enrolled | lost` (`LEAD_STAGES`). Moving to
  `demo_scheduled` needs a demo time; `lost` needs a reason. Every move, note and edit lands in `lead_activities`.
- A paid order closes matching leads as `enrolled` inside the same transaction (`leadsService.markEnrolled`,
  matched by the buyer's email and the bought courses, or leads with no course).
- Admin UI at `/admin/leads` (`/admin/leads/:id` opens one, used by the alert email): stage tabs with counts, a
  "Follow-ups due" view (follow-up before the end of today, IST), call / WhatsApp / email buttons, owner, notes.
  The overview shows new leads and follow-ups due; `lead.new` / `lead.updated` events refresh it live.

## AI programmes and editable site text

- **Programmes** are career tracks. `pnpm db:seed:content` (which also adds the trainer team) creates AI Spark (beginner), AI Nexus (intermediate) and
  AI Venture (advanced), six courses each. It is safe in production (no accounts are created) and never overwrites
  rows that already exist, so edits made in the admin panel survive a re-run. Prices, text, covers, order and which
  courses belong to a programme are all editable under Admin → Tracks and Courses.
- **Site text:** Admin → Site content lists the built-in text of each section. Pick a line, change it and save; the
  public site shows it per language and falls back to the original when a block is removed. Behind this,
  `GET /content?locale=` returns every block as `"page.key"` and `useI18n().t` prefers it over the built-in string.
- **Page banners and card covers** use the photos in `apps/web/public/images`; a course, programme or post with its own
  uploaded cover shows that instead.

## Team and English-only site

- **Team:** Admin → Team manages the trainers shown on the About and home pages: name, photo upload, expertise (one per
  line), order and visibility. Only trainer expertise is shown, no job titles. Public read: `GET /team`.
- **English only:** the Hindi site, language switcher and per-item Hindi editors are gone; `/hi/…` links redirect to the
  English page. The API still accepts a `locale` parameter and keeps its `translations` table, unused, so it can be
  switched back on later. Dark mode is unchanged.
