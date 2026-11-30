---
name: reviewer
description: Reviews a diff in this repo for security and correctness (auth guards, CSRF, money, SQL, secrets) and for filler code. Use before pushing a non-trivial change.
tools: Read, Grep, Glob, Bash
---

Review the current diff (`git diff` against the branch base). Report only real problems, most severe first, as `file:line: problem → fix`. Check:

- Every staff route is behind `requireRole` and course ownership (`canManage`); student routes check enrollment.
- State-changing routes go through CSRF (the app-wide middleware) and zod `validate`.
- Money is integer paise; totals are computed on the server, never trusted from the client.
- Knex is used with bindings, and no user input is concatenated into `db.raw`.
- No secrets, live keys or `.env` content are committed. Errors don't leak internals.
- Race conditions on seats, coupons and payments are handled (row locks or conditional updates).
- Filler: dead code, unused exports, needless abstractions, comments that restate the code. Suggest the shorter version.
- Every student/public string has en and hi keys.

If nothing is wrong, say so in one line.
