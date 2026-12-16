---
name: design-review
description: Review a UI route against docs/DESIGN.md and the product design quality bar before a PR. Foundations and craft are hard failures, picks are consistency checks, anything else becomes an offer to run /design. Screenshots at desktop and mobile width, at most 5 issues, never edits files.
argument-hint: "[route, e.g. /dashboard]"
disable-model-invocation: true
allowed-tools: Bash(git diff *) Bash(git status *) Bash(git log *) Bash(cat docs/DESIGN.md) Read Grep Glob
---

Design review of route: $ARGUMENTS

Changed UI files on this branch:
!`git diff main...HEAD --name-only -- src/app src/components 2>/dev/null || true`

Design system (quality bar, foundations, picks):
!`cat docs/DESIGN.md`

**Don't edit files during the review.** After it, styling issues (classes, layout, contrast, sizes) are Claude's to fix once Karim says go; logic issues (state, ARIA wiring driven by results, data, errors) are Karim's. Explain every issue in plain words first: what the user would notice, then the fix.

## Steps

1. **Dev server.** Check that `http://localhost:3000` responds. If not, ask Karim to run `npm run dev` and stop until he confirms.
2. **Screenshots** of the route at **1280px** and **375px** wide.
   - Use Playwright only if it's already in `node_modules`, otherwise a browser tool if this session has one. **Don't install anything without asking** (Playwright is parked in the roadmap backlog).
   - Signed-in routes need a logged-in browser; a fresh headless browser only sees `/login`. If no browser tool is available, ask Karim for the two DevTools screenshots (device toolbar → 1280 and 375) and wait.
3. **Use `docs/DESIGN.md`** (loaded above), then grep the changed files above (excluding `src/components/ui/`):
   - **Foundations (hard failures):**
     - Hex values or raw Tailwind colors (`bg-white`, `text-gray-600`, …). `src/app/globals.css` is exempt: it's the token file, where the hex values belong.
     - Spacing steps outside 1, 2, 3, 4, 6, 8, 10, 12, or arbitrary widths (`w-[`, `max-w-[`).
     - Missing states: no `<Suspense>` skeleton fallback, no empty-state branch, a bare `Loading...`.
     - Inputs without a `<Label htmlFor>`, icon-only buttons without `aria-label`, errors without `aria-describedby` / `aria-invalid`.
     - Contrast below 4.5:1 (text) or 3:1 (focus ring, icons, dots), targets under 44px.
   - **Craft (the quality bar in DESIGN.md; judge it on the screenshots as a senior product designer would):**
     - Saturated colour blocks or decorative gradients/textures carrying the design; brand colour used beyond accents.
     - Wireframe-like illustrations (grey labels + chips) instead of real-looking product UI.
     - Flat hierarchy: no single hero element; headings the same size as competing text; orphan words in headlines.
     - Clutter: more elements in a region than the screen's one goal needs.
     - Unpolished details: default browser autofill or focus styling, one heavy drop shadow, inconsistent radii, things pixel-centered but optically off.
   - **Picks (consistency):**
     - Bordered, filled or shadowed grouping containers, including `<Card` (no boxes).
     - Colors beyond the palette's own shades and the three status tokens.
     - Status shown as a filled pill instead of dot + label.
     - Sidebar or side panel brighter than the page.
     - Any other logged pick the screen ignores.
4. **Critique in this order:** hierarchy → layout/alignment → spacing → color/contrast → states → mobile → accessibility. **At most 5 issues, worst first.** Tag each one:
   - **Craft:** must fix. Name the quality-bar rule it breaks, the reference product that does it well, and the fix in words.
   - **Foundation:** must fix. Say what's wrong (`file:line` or the screenshot area), the principle or minimum it breaks, and the fix in words (class names are fine, no full code blocks).
   - **Pick:** inconsistent with a logged pick. Name the pick and its date, and the fix in words.
   - **Open:** looks off, but no foundation or pick covers it. **Don't impose a fix.** Name the principle at stake and offer: "run `/design <question>` to pick from options".
5. **Keep:** name one specific thing that works well, and why.
6. End with `Next: fix these, then /design-review again.` If there are no Craft, Foundation or Pick issues: `Next: /ship-user`.
