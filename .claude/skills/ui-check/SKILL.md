---
name: ui-check
description: Screenshot changed pages at desktop and phone width in light and dark, then review them like a professional designer. Use after any change to apps/web screens and before showing UI to the user.
---

1. Make sure the API (:4000) and web (`pnpm dev`, :5173) are running, with sample data in the dev db.
2. With Playwright (`require('playwright')`, `chromium.launch()`), open each changed route at 1280×900 and 375×812, with `colorScheme` light and dark. Save screenshots to `/mnt/project-files/screens/` (or the scratchpad), using `deviceScaleFactor: 2` for any the user will see.
3. Fail on: page errors, 5xx responses, or `document.documentElement.scrollWidth > innerWidth`.
4. Hand the screenshots to the `design-critic` subagent, or apply its checklist yourself, and fix what it flags.
5. Report what you checked in one line, and attach the 2–3 screenshots that matter.
