#!/usr/bin/env bash
# SessionStart (cloud only): Postgres up, packages installed, schema current.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
(service postgresql start || pg_ctlcluster --skip-systemctl-redirect 16 main start) >/dev/null 2>&1
pnpm install --frozen-lockfile --silent >/dev/null 2>&1
pnpm -s db:migrate >/dev/null 2>&1
exit 0
