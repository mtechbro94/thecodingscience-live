---
name: sync-mac
description: Push the PR branch to both GitHub repos and update Muzamil's local copy on the Mac. Use after committing work the user should see locally, or when asked to push everywhere.
---

1. `git push -u origin claude/project-thread-k69zl9` (Muzamil-Aslam repo). Never force-push, never push to main.
2. Start Remote Control on the Mac folder `~/Desktop/thecodingscience-live`, with instructions to:
   - `git fetch muzamil claude/project-thread-k69zl9 && git merge --ff-only FETCH_HEAD`. If that fails because of local commits, stop and report them; don't overwrite them.
   - Run `pnpm install && pnpm db:migrate`, restart `pnpm dev`, and check that `http://localhost:5173/courses` returns 200.
   - Run `git push origin claude/project-thread-k69zl9` (the mtechbro94 repo), fast-forward only.
   - Never open or print `apps/api/.env`.
3. Tell the user the commit hash and that the local site is updated.
