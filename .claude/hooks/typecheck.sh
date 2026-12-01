#!/usr/bin/env bash
# Stop: typecheck only when JS changed since the last commit; a failure sends Claude back to fix it.
cd "$CLAUDE_PROJECT_DIR" || exit 0
git status --porcelain -- '*.js' '*.jsx' '*.mjs' | grep -q . || exit 0
out=$(pnpm -s typecheck 2>&1) || { echo "$out" | tail -30 >&2; exit 2; }
