---
name: design
description: Design a screen, feature or open visual question by showing Karim 2–3 options as one static HTML preview, waiting for his pick, logging it in docs/DESIGN.md, then giving a build spec (not code).
argument-hint: "[screen, feature or question, e.g. dashboard, table separation]"
disable-model-invocation: true
---

Design: $ARGUMENTS

Installed shadcn primitives:
!`ls src/components/ui 2>/dev/null || true`

Learning tracker (what Karim already owns, so you know what to explain and what to skip):
!`cat docs/LEARNING.md 2>/dev/null || true`

Design system (quality bar, foundations, picks, open questions):
!`cat docs/DESIGN.md`

Product map (each screen's purpose, data, main action and states; the shared components):
!`cat docs/PRODUCT.md 2>/dev/null || echo "no PRODUCT.md yet"`

**Visual choices are Karim's.** Claude shows options, recommends one and waits. Foundations and accessibility minimums in `docs/DESIGN.md` are fixed. UI work is **split by layer** (CLAUDE.md): Claude writes the presentation (layout, Tailwind, styling), Karim writes the logic (forms, Server Actions, state, data loading, errors). Every recommendation names the principle behind it (hierarchy, alignment, spacing, contrast, consistency).

**Hold the Product design quality bar in DESIGN.md** (senior product designer, references like Linear, Vercel, Stripe, Attio): restraint with colour, real product shots, typographic hierarchy, few elements, depth and polish. Accessibility minimums are the floor, not the goal.

## Steps (stop where marked)

0. **Branch check.** Run `git status -sb`. Previews are git-ignored, but the pick (DESIGN.md) and the build go on `feat/ui-<screen>`: if you're not on it, give the `git switch -c` command and wait before writing any tracked file.
1. **Frame it.** Use `docs/DESIGN.md` (loaded above). In a few lines:
   - The user, their **one** main goal on this screen, and the data shown (and which service provides it). Take the purpose, data, main action and states from the screen's row in `docs/PRODUCT.md`. If the screen isn't on the map, stop and suggest `/product <screen>` first.
   - **Components to reuse** from PRODUCT.md's component inventory, before inventing new ones. A new shared component is proposed for the inventory too.
   - **Picks that apply** (reused as they are, e.g. S1 shell, no boxes, status dots).
   - **Open questions** this screen raises: anything in DESIGN.md's open list it touches, plus any visual question no pick covers. For a new screen, its overall layout is always one of them.
2. **Build the preview:** one static file, `design-previews/<screen>.html` at the repo root (git-ignored, throwaway, never inside `src/`).
   - Plain HTML + CSS. No React, no Tailwind, no JS unless a hover/toggle needs it to be judged.
   - Inter from Google Fonts (`<link>`), and the **exact tokens** from DESIGN.md as CSS variables in `:root`.
   - Realistic Calibr content (roles, synthetic candidate names, durations, skill scores, minutes left). Never real personal data.
   - For each open question: **2–3 genuinely different** options, side by side, labelled **A / B / C**, each with one line on its trade-off and the **product it's modelled on**. At least one option is a grade-A version of a named reference. Every option already applies the existing picks.
   - **Self-critique before handing over:** check each option against the quality bar's "looks cheap" list and fix what fails. Don't show Karim an option you wouldn't defend to a senior designer.
   - Each option must pass the accessibility minimums. If one can't, say which minimum it breaks and show the closest passing version instead.
3. **Hand it over:** give the file path to open in a browser, your recommendation with the visual reason (the principle), then **stop and wait for Karim's pick**. He may mix ("A's header with B's table"): if so, update the preview and confirm before moving on.
4. **Log the pick** in DESIGN.md's Picks section: `- **YYYY-MM-DD · <topic>.** Picked: … Rejected: …` (the options he didn't choose). Remove the question from the open list if it was there. Log only what he chose, nothing else.
5. **Build the presentation** (Claude writes it) and **hand Karim the logic.** Use the checklist below to build the styled markup: keep existing logic as it is, and leave new logic as a `TODO(Karim)` stub with its contract (types, signature). Then explain the markup in 2–3 plain lines (no class-by-class lecture), and give Karim **one logic step at a time**: what it does in plain words, why, the doc to read, and a test or check that proves it works. Checklist:
   - **Files:** paths to create or change (`src/app/...`, `src/components/...`).
   - **Component tree:** an indented outline, each node marked **Server** or **Client** (Client only where there's state or events), with why.
   - **shadcn:** the primitives to use, and the exact `npx shadcn@latest add <names>` for any not installed above. Karim runs it.
   - **Layout:** flex or grid, container width, key Tailwind classes (spacing steps from Foundations only).
   - **Tokens** for text, surfaces, status dots and borders. No raw colors.
   - **4 states:** empty (exact sentence + action), loading (skeleton shape), error (message + retry), success.
   - **Responsive:** what changes under 640px and under 1024px. If that's an open question, show it as options in step 2 rather than deciding.
   - **Accessibility checklist:** labels, `aria-*`, focus order, contrast, 44px targets, live regions.
   - **Next.js:** if a Next pattern is involved (Suspense, Server Action, dynamic route), name the guide in `node_modules/next/dist/docs/` to read first.
6. **Verify the real result** before calling it done: if `@theme` changed, Karim restarts `npm run dev`; then judge his screenshots at 1280 and 1920 (and 375) against the preview and the quality bar.
7. **Wrap up:** once Karim's logic works, `/design-review <route>` before the PR. Give the branch (`feat/ui-<screen>`) and the commit to make once built, e.g. `git add <paths>` + `git commit -m "feat(ui): restyle login to design system"`. The pick logged in DESIGN.md goes in that branch as a `docs(design): ...` commit.
