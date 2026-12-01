# legacy/

Read-only material from the old MySQL-backed site. Nothing here is built or run.

- `images/` — the old site's uploaded images. Used by the data import
  (`pnpm --filter @tcs/api db:import-legacy -- --images ../../legacy/images`) and mounted by Caddy so old
  `/assets/images/…` URLs keep working (`deploy/docker-compose.prod.yml`).
- `mysql/` — the old MySQL schema and migrations, the source format that `apps/api/src/etl/transform.js` maps from.

Delete this folder once the production data import is done and old image URLs no longer get traffic
(remove the `/assets/*` block in `deploy/Caddyfile` and its volume mount at the same time).
