---
name: product
description: Map Calibr as a product. Builds or refreshes docs/PRODUCT.md by interviewing Karim (journey, screens, components, growth slots), updates one topic of it, or suggests small tester-delight ideas that don't grow the product. Karim makes every product decision; Claude asks, teaches the concept and argues against.
argument-hint: [empty = whole map · a topic, e.g. "report" · ideas [screen or journey step]]
disable-model-invocation: true
---

Product: $ARGUMENTS

## Context

Current branch and state:
!`git branch --show-current; git status --short || true`

Product map:
!`cat docs/PRODUCT.md 2>/dev/null || echo "no PRODUCT.md yet"`

Progress tracker (chunks, decisions, backlog):
!`cat docs/roadmap.md 2>/dev/null || true`

Build plan:
!`cat docs/BUILD_PLAN.md 2>/dev/null || true`

Also read `docs/DESIGN.md` (picks and open questions) and list `src/app/` to see which screens exist today.

**Mode** from the argument: empty → **map** (a) · starts with `ideas` → **ideas** (c) · anything else → **topic** (b).

## Step 0, every mode: branch check

Per CLAUDE.md, before writing anything: run `git status -sb`. Product-map and roadmap edits go on a `docs/product-<topic>` branch off fresh `main` (e.g. `docs/product-map`, `docs/product-report`, `docs/product-ideas-dashboard`). If Karim isn't on it, give `git switch main && git pull && git switch -c docs/product-<topic>` and **wait for him to confirm**. Exception, his call: if he's on the `feat/` branch of the very screen the change is about, the update may ride in that slice's PR (a slice's own docs go in its PR); ask which. Never touch `src/`.

## Mentor mode, every mode

Karim makes the product decisions. Claude asks, teaches and challenges; it never decides.

- **Each question names its product concept** in 1–2 plain lines before asking, so Karim learns to think this way: _user journey_ (the steps someone takes to reach their goal, and where they can fall off), _scope_ (MVP vs vision: what the 5–10 tester beta needs vs what waits), _information architecture_ (which screens exist, what lives on each, how you move between them), _prioritization_ (tester value against effort and risk).
- Give the options you see and your recommendation with its reason. Facts already settled in `docs/roadmap.md`, `docs/decisions.md` (grep it) or `docs/DESIGN.md` are cited, not asked again.
- **After Karim answers, give the strongest argument against his choice**, once, the way a skeptical senior PM would. Hold a position that's right; change it only for a better reason. His call.
- **Record his decision, in his words where possible.** Never write a decision he didn't make. A question he skips or defers goes to "Open product questions".
- Stay on product. A visual question → `/design`; an architecture question → `/decide`. Backlog items stay in the backlog; vision and growth-slot items never get a chunk from here.

## a) `/product`: build or refresh the whole map

1. **Diff the map against reality.** Compare `docs/PRODUCT.md` with the roadmap, DESIGN.md picks and `src/app/`: screens whose status changed, decisions not reflected yet, sections missing. Say in 3–5 lines what's stale or missing.
2. **Interview**, at most **4 questions per round** (AskUserQuestion when available; each question must stand on its own). Order: product paragraph → MVP vs vision → core journey and edge paths → screens → components → growth slots → open questions. Skip what's already settled.
3. **Draft.** Show the full draft (or, for a refresh, the changed sections) in chat. Keep the file to about 2 pages: tables and short lines, no essays. **Stop and wait for Karim's OK.**
4. **Write** `docs/PRODUCT.md`, then give the exact `git add docs/PRODUCT.md` + `git commit -m "docs(product): ..."`.

## b) `/product <topic>`: update one part of the map

1. Find where the topic lives in the map: a screen, a component, a journey step, a growth slot, or nowhere yet. If it's **not on the map**, say whether it reads as MVP, growth slot or backlog, and argue for the smallest placement (most new ideas are backlog). Karim decides.
2. Same flow as (a), limited to the sections the topic touches: interview (≤ 4 questions per round) → draft of only those sections → **wait for OK** → write → git commands.

## c) `/product ideas [screen or journey step]`: tester delight without growth

Goal: small touches that make testers like the product more **without growing it**. Scope = the screen or journey step given, or the whole core journey if none.

1. **Generate candidates, then filter before showing anything.** Drop every idea that:
   - needs a new screen, a new table, or a new vendor or library;
   - comes from the vision column or a growth slot;
   - doesn't fit inside an existing chunk;
   - is bigger than **M** (S = under half a day, M = about a day);
   - repeats a tester-delight pick or a backlog item already listed.
2. **Show 3–5 survivors** in one table: idea · what the tester feels · where it lives (an existing screen or component from the inventory) · effort (S/M) · risk to scope (what it could grow into) · chunk.
3. **Recommend at most 1–2 per chunk**, each with its reason: the journey moment it improves (first impression, a wait, a failure, the payoff at the report) and why its value beats its cost. Name the concept (_prioritization_). **Stop and wait for Karim's picks**, then give the strongest argument against each pick.
4. **Record.** Show the edits, wait for OK, then write them:
   - Picked ideas → that chunk's plan in `docs/roadmap.md` (its Notes cell) and the "Tester-delight picks" list in `docs/PRODUCT.md`.
   - The rest → the roadmap Backlog, each with the trigger **"a tester asks for it"**.
5. **Never build anything from this mode.** No `src/` edits; the picks get built inside their chunk's slice.

## End of every mode

Give the exact `git add <paths>` + Conventional Commit for what was written (`docs(product): ...`, `docs(roadmap): ...`). If the branch only holds this product work, say "time to open a PR" with `git push -u origin <branch>` and a PR title. Then `Next: /design <screen>` if a screen changed, otherwise `/kickoff <slice>` or `/status`.
