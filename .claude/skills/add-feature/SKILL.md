---
name: add-feature
description: Add a feature to the platform end to end (migration, shared schema, API, tests, screens, en/hi text). Use for any new feature or field in apps/api, apps/web or packages/shared.
---

Principles: write the least code that works, no filler; plan before code; design like a professional, not like AI.

1. **Plan first.** Post 3–6 lines: tables/columns, endpoints, screens, what you will not build. Wait if the user asked to review plans.
2. **Migration** `db/migrations/<yyyymmddhhmmss>_<name>.js` with `up` and `down`. Money in paise (int), times `timestamptz`, FKs with `onDelete`.
3. **Shared schema** in `packages/shared/src` (zod 4). Public input → `schemas.js`; staff input → `manage.js`. camelCase keys; `columnsFrom()` maps to snake_case.
4. **API** in `apps/api/src/modules/<area>`. Reuse `validate`, `handle`, `AppError`/`notFound`, `audit`, `notify`. Guard with `requireRole`. Staff course features go in `courses/workspace.js` (mounted for admin and trainer).
5. **Tests** in `apps/api/test/<area>.test.js` with `signIn(role, email)` and `resetAll()` from `helpers.js`. Cover the happy path, the permission check and one rule.
6. **Web** in `apps/web/app/routes` (add to `routes.js`). Use `~/components/ui` and `~/components/dash` (`FieldForm`, `DataState`, `Tabs`, `Drawer`). Student/public text goes through `t()` with keys in both `i18n/en.js` and `i18n/hi.js` (a test checks they match). Admin/trainer screens are English.
7. **Docs:** one short section in `PLATFORM.md`.
8. **Verify:** `pnpm typecheck`, the touched test files, then the `ui-check` skill for changed screens.
