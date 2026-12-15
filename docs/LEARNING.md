# Learning tracker

Claude reads this to decide what to explain (skip **owned** concepts) and what it may write for you (a pattern marked **owned** moves to the delegate zone).

Status: `new` (not done yet) · `practiced` (done once, with help) · `owned` (done it, can explain it without notes; set by Karim after a teach-back in `/ship-user`)

Seeded from the decisions log. Adjust the statuses honestly; only you can promote something to `owned`.

| Concept / pattern                                                                                            | Status    | Evidence (file, PR or commit)                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------- |
| Zod env validation, fail at build                                                                            | practiced | `src/env.ts`                                                                                                   |
| Route Handler (`app/api/*/route.ts`)                                                                         | practiced | `/api/health`, `/auth/confirm`                                                                                 |
| Prisma migrations (`migrate dev` / `deploy`), RLS by hand                                                    | practiced | init migration                                                                                                 |
| Vitest integration harness (`_test` guard, truncate, serial)                                                 | practiced | `tests/integration/`                                                                                           |
| Interactive `$transaction` + conditional `updateMany` claim                                                  | practiced | `onboardTenant`, `finalizeSession`                                                                             |
| READ COMMITTED visibility / "on conflict, re-read"                                                           | practiced | `onboardTenant`, `finalizeSession`                                                                             |
| Supabase SSR auth: `getClaims`, `verifyOtp` + `token_hash`                                                   | practiced | `/auth/confirm`                                                                                                |
| Server Component page (data loaded on the server)                                                            | practiced | `signup/page.tsx` (invite check on load)                                                                       |
| Server Actions + `useActionState` forms                                                                      | practiced | `signup/actions.ts`, `login/actions.ts`, 4a `interview-form.tsx` (client wrapper keeps the JD)                 |
| Proxy (`src/proxy.ts`, formerly middleware) session refresh                                                  | practiced | `src/proxy.ts`, `lib/supabase/proxy.ts`                                                                        |
| Adapter pattern: wrap a vendor SDK, unit-test the mapping                                                    | practiced | `log-in-adapter.ts`, `sign-up-adapter.ts`                                                                      |
| Ports & adapters: inject vendor capabilities into services                                                   | practiced | `signUpWithInvite(fields, { signUp })`; 3a: decided _not_ to use one for unpdf                                 |
| Expand → migrate → contract migrations on live data                                                          | new       | after beta data exists                                                                                         |
| Protected pages (`requireAuthContext` in a page loader), logout                                              | practiced | `dashboard/page.tsx`, `auth/actions.ts` (PR #14)                                                               |
| Cache Components: `<Suspense>`, `connection()`, prefetch vs request time                                     | practiced | `require-auth-context.ts` (PR #14), 4a `/interviews/new` + `/interviews/[id]` (PR #26)                         |
| Tenant-scoped service reads (`id` + `tenantId`, cross-tenant test)                                           | practiced | `account-service.ts` (PR #14)                                                                                  |
| Health check: DB ping + timeout (`Promise.race`), 503 for monitors                                           | practiced | `health-service.ts` (PR #20)                                                                                   |
| Monitoring a separate process (worker health, alerts)                                                        | new       | Chunk 4                                                                                                        |
| **Design:** contract from rules (types, signature, tests), scored /4                                         | practiced | `minutesForDuration` 4/4, `finalizeSession` contract 4/4 (2a), `ParseCvResult` (3a, help on grouping + naming) |
| **Design:** design note (data flow, transactions, concurrency, queries)                                      | practiced | 2a finalize steps, designed with guidance; 3b answers consolidated with help                                   |
| **Design:** scoping a slice (Done Gate, split, what to park)                                                 | practiced | Chunk 3 split, 2b → 4a, D6, JD as pasted text (2026-12-03)                                                     |
| DB `CHECK` constraint by hand (`migrate dev --create-only`) + test the DB refuses                            | practiced | `tenant-balance-constraint.test.ts` (2a)                                                                       |
| Results for expected outcomes vs throws for unexpected (webhook retry semantics)                             | practiced | `FinalizeSessionResult` (2a)                                                                                   |
| Postgres concurrency under load (`Promise.all` races)                                                        | practiced | `session-service.test.ts` 10-at-once test (2a), 5-way create race (4a)                                         |
| Parsing untrusted uploads: size limit, magic bytes, in-memory only                                           | practiced | `cv-parser-service.ts` (3a)                                                                                    |
| Bytes in JS: `Uint8Array`, `TextEncoder`/`TextDecoder`, `slice` vs `subarray`, detached `ArrayBuffer`        | practiced | `parseCv` (3a): two bugs found by tests                                                                        |
| `catch (error: unknown)` + `instanceof` narrowing                                                            | practiced | `parseCv` (3a)                                                                                                 |
| Test fixtures (generated real files) + asymmetric matchers (`stringContaining`, `any`)                       | practiced | `cv-parser-service.test.ts` (3a)                                                                               |
| Learning a library: docs → types (Ctrl+click) → experiment                                                   | practiced | unpdf (3a), probes run by Claude                                                                               |
| Prompt-injection containment: XML tags + output encoding (escape `<` `>`), rules last                        | practiced | `candidate-prompt.ts` (3b)                                                                                     |
| Prompt as a pure function: wording constants vs assembly, tests pin structure + key phrases                  | practiced | `candidate-prompt.ts` (3b), template literal written by Claude on request                                      |
| String assertions: `toContain`, `indexOf` ordering, counting with `split`, `it.todo`                         | practiced | `candidate-prompt.test.ts` (3b)                                                                                |
| Tests that tell implementations apart (mutation-testing mindset)                                             | practiced | `jd-service.test.ts` whitespace tests (3b)                                                                     |
| Constraint over check: partial unique index + `P2002` → result (check-then-act / TOCTOU race)                | owned     | `createInterviewSession` (PR #26); teach-back 2026-12-11 solid without help                                    |
| Prisma preview features, normalized index predicates, drift check (`migrate diff`)                           | practiced | `InterviewSession_one_active_per_user` migration (4a)                                                          |
| Batch vs interactive `$transaction`                                                                          | practiced | `createInterviewSession` delete stale `PENDING` + create (4a)                                                  |
| Frontend basics: HTML/CSS/JS layers, Tailwind utilities, flexbox (`gap`, stretch, `self-*`), no fixed widths | practiced | `/interviews/new` built from zero (4a)                                                                         |
| shadcn: you own the code, `className` override via `cn`, `asChild` (Slot pattern)                            | practiced | `CardTitle` override, dashboard button link (4a)                                                               |
| Dynamic routes `[id]`, `params` as a Promise, `PageProps`, passing a Promise into a `<Suspense>` child       | practiced | `/interviews/[id]/page.tsx` (4a)                                                                               |
| `<Link>`: client-side navigation + prefetch                                                                  | practiced | dashboard "New interview" link (4a)                                                                            |
| Browser debugging: Inspect element, Fast Refresh stale state, stale generated types, wrong auto-import       | practiced | 4a: stale `useActionState` state, `PageProps` route types, lucide `Link`                                       |
| LiveKit tokens, rooms, webhooks                                                                              | new       | Chunk 4                                                                                                        |
| Voice agent pipeline (STT → LLM → TTS)                                                                       | new       | Chunk 4                                                                                                        |
| Background jobs / retries (Inngest)                                                                          | new       | Chunk 5                                                                                                        |
| LLM structured outputs                                                                                       | new       | Chunk 5                                                                                                        |

## Frontend track

All UI follows `docs/DESIGN.md`. Since 2026-12-12 UI is **split by layer**: Claude writes the presentation (layout, Tailwind, styling), Karim writes the logic (forms, Server Actions, state, data loading, errors). The goal is reading and changing UI code confidently, not memorizing classes. Login (`feat/ui-login`) was the last screen Karim styled by hand.

| Concept / pattern                                                                                 | Status | Evidence (file, PR or commit)                            |
| ------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------- |
| Layout: flexbox and grid (`gap`, `grid-cols-*`, sidebar + content)                                | new    | flexbox basics practiced in 4a (see above); grid not yet |
| Tailwind + theme tokens (`bg-primary`, `text-muted-foreground`, `@theme inline`, no raw colors)   | new    |                                                          |
| shadcn composition (combine primitives, `variant` / `size`, `asChild`, no Card-wrapping)          | new    | `CardTitle` override, `asChild` link (4a)                |
| Server vs Client Components for UI (`"use client"` only where there's state or events)            | new    | `interview-form.tsx` client wrapper (4a)                 |
| Forms with Server Actions: pending (`disabled` + spinner), inline field + form errors, keep input | new    | 4a `/interviews/new` (errors), not yet to DESIGN.md      |
| The 4 screen states: empty, loading (skeleton as `<Suspense>` fallback), error + retry, success   | new    |                                                          |
| Responsive design (mobile first, `sm:` / `md:` / `lg:`, table → list rows, sidebar → sheet)       | new    |                                                          |
| Accessibility basics (contrast, focus ring, labels, `aria-*`, 44px targets, keyboard)             | new    |                                                          |

**First practice: restyle the existing screens to DESIGN.md, one PR per screen** (`/design` before, `/design-review` before the PR):

1. **Foundations first, as its own PR** (no layout changes): the tokens in `globals.css`, Inter in `layout.tsx`, a metadata title template there (`"%s · Envision"`, replacing "Create Next App"), and the shadcn primitive sizes + full-strength focus ring. Every page's colours change at once, so say that in the PR description.
2. login · signup · check-email · onboarding · dashboard (the first signed-in screen also builds the S1 shell) · interviews/new · interviews/[id] · auth/error.
3. **Landing page `/`**, replacing the Next.js starter page. It's what a portfolio visitor sees first, so it ships before the beta.

## Product track

Product thinking, practised through `/product` and the map in `docs/PRODUCT.md`. Claude asks and argues; Karim decides. The goal is to judge what's worth building, the way a senior engineer or forward-deployed engineer has to.

| Concept / pattern                                                                                 | Status | Evidence (file, PR or commit)                      |
| ------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------- |
| User journeys: the happy path, edge paths and where users drop off                                | new    | `docs/PRODUCT.md` journey (drafted from decisions) |
| Scoping MVP vs vision: what the beta needs, growth slots that guide structure without being built | new    |                                                    |
| Prioritizing tester value: value vs effort and scope risk, saying no                              | new    |                                                    |
| Information architecture: which screens exist, what lives on each, how you move between them      | new    |                                                    |

## Senior track

One senior concept per slice, learned when the product needs it: `/kickoff` teaches it (the "senior lens"), `/ship-user` asks about it in the teach-back. Rows are added as slices meet new ones.

| Concept / pattern                                                                                | When it shows up                   | Status    | Evidence (file, PR or commit)                          |
| ------------------------------------------------------------------------------------------------ | ---------------------------------- | --------- | ------------------------------------------------------ |
| Build vs buy: what to own (your value) vs rent (commodity), and the cost of switching later      | AI stack decisions, before 4b      | new       |                                                        |
| Latency budgets: every hop of a real-time path spends part of ~1 s                               | 4b voice spike                     | new       |                                                        |
| Capability tokens: a token that says _what_ you may do and expires (LiveKit JWT)                 | 4c token route                     | new       |                                                        |
| Two processes, one source of truth: who owns a session's state (web app vs worker)               | 4c / 4d                            | new       |                                                        |
| At-least-once delivery + reconciliation: duplicate, late or lost webhooks; ending stuck sessions | 4d webhook                         | new       |                                                        |
| Safe deploys and rollbacks: calls in progress while the worker redeploys                         | 4e                                 | new       |                                                        |
| Queues, retries, backoff, dead letters                                                           | Chunk 5 grading job                | new       |                                                        |
| Evals for LLM features: measure quality on a fixed set before changing a model or prompt         | Chunk 5 grader                     | new       |                                                        |
| Unit economics: cost per interview minute, margin, pricing from real usage                       | first tester calls, before pricing | new       |                                                        |
| Observability + SLOs: logs, metrics, traces, targets like "99% of reports within 2 min"          | Chunk 6                            | new       |                                                        |
| Threat modelling + data privacy: what can go wrong with CVs, data minimization, retention        | before testers (Chunk 6)           | new       |                                                        |
| ADRs and trade-off writing                                                                       | always                             | practiced | `docs/roadmap.md` decisions log (each entry is an ADR) |

## AI engineering track

What makes Calibr an AI product rather than a wrapper is the system around the model. Training LLMs from scratch is ML research and out of scope (a tiny laptop GPT is fine as a side-quest). Evals and unit economics also sit in the Senior track; here they're listed as AI skills. `later` rows wait for their backlog trigger in `docs/roadmap.md`; they're never built just to learn.

| Skill                                                                                                   | When it shows up                           | Status    | Evidence (file, PR or commit) |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------- | ----------------------------- |
| Context engineering: what goes in the prompt, in what order, and when it fits whole vs needs retrieval  | 3b persona prompt                          | practiced | `candidate-prompt.ts` (3b)    |
| Prompt-injection containment, direct and indirect (spoken by the HR user, leaked through the candidate) | 3b, Chunk 5 grader                         | practiced | `candidate-prompt.ts` (3b)    |
| Real-time voice agents: streaming, VAD, turn detection, interruptions                                   | 4b voice spike                             | new       |                               |
| Choosing models by measurement: time to first token, quality, cost per call, version pinning            | 4b scorecard, persona harness              | new       |                               |
| Evals: a fixed test set scored automatically, run before any model or prompt change                     | persona harness (after 4b), Chunk 5 grader | new       |                               |
| Token cost: context growth per turn, prompt caching                                                     | 4b scorecard                               | new       |                               |
| Structured outputs: a JSON schema the model must follow, validated with Zod                             | Chunk 5 grader                             | new       |                               |
| LLM-as-judge: rubric design, agreement with human labels, run-to-run consistency                        | Chunk 5 grader                             | new       |                               |
| LLM observability: prompts, outputs, tokens and latency logged per call                                 | Chunk 6                                    | new       |                               |
| RAG: chunking, embeddings, retrieval, and when _not_ to use it                                          | backlog (customer handbook)                | later     |                               |
| Inference basics: tokens/sec, model size vs quality, why GPUs                                           | backlog side-quest (Kokoro, Ollama)        | later     |                               |
| Fine-tuning a small model on our own graded transcripts                                                 | backlog (once there's data)                | later     |                               |

## Teach-back log

Short answers you gave in `/ship-user`, kept so you can see progress. Newest first.

- 2026-12-11 · 4a start interview · _Constraint vs check-first:_ right (check-then-act race; the index is the atomic guard). Added: the industry name TOCTOU (time-of-check to time-of-use); two requests both see "none" and both insert.
- 2026-12-11 · 4a start interview · _`deleteMany` without the `PENDING` filter:_ right (free minutes). Added the chain: the LiveKit call keeps running, the finalize gate matches 0 rows → `not_finalizable` → 200, nothing charged, transcript lost.
- 2026-12-11 · 4a start interview · _`PRO` chooses the call length:_ partly (select → action passes → service validates ✅). Corrected: allowed lengths live in the plan-config map in code, not a DB table; the service decides using `planTier` read from the DB; DB constraints are for concurrency invariants; store the chosen length on the session.

- 2026-12-06 · 3b JD + persona prompt · _Escape all `<` `>` vs delete `</candidate_cv>`:_ mostly right (variants slip through). Corrected: our own tags are never touched; the real danger is that deleting can _assemble_ a new tag from leftover pieces (`</cand</candidate_cv>idate_cv>`), which escaping can't.
- 2026-12-06 · 3b JD + persona prompt · _Escaping the whole prompt:_ right (our tags get escaped, CV/JD tests fail). Added: containment tests fail too, while the ordering test still passes because of the `indexOf` -1 trap — several tests checking different things protect you.
- 2026-12-06 · 3b JD + persona prompt · _The Chunk 5 grader:_ partly (escape the transcript). Added: the HR user has a motive to inject by speaking; CV text can leak in through the candidate's answers (indirect injection); reuse tags + escaping + rules last, move `escapeTags` to a shared file; structured outputs narrow what an injection can do.

- 2026-12-04 · 3a CV parser · _Why check magic bytes ourselves:_ partly ("cheaper, don't trust the library"). Added: keeps untrusted bytes away from a complex parser (attack surface), and it's what separates `not_pdf` from `corrupted` — unpdf throws the same error for a JPEG and a broken PDF.
- 2026-12-04 · 3a CV parser · _Passing `bytes` without `.slice()`:_ right (reused bytes would be empty). Added: logging, hashing or retrying would be silently wrong with no error; a function shouldn't change its inputs.
- 2026-12-04 · 3a CV parser · _Adding DOCX:_ right (PK magic bytes, library, rename). Added: magic bytes now route to a parser (content sniffing); `PK` matches any ZIP so the DOCX library is the second check; the rename touches service, tests and UI.

- 2026-12-03 · 2a charge minutes · _Gate as one conditional update vs read-first:_ mostly right ("reads race, charge twice"). Corrected: the conditional update stops the race (row lock + `WHERE` re-check after the wait); the transaction keeps gate + charge together; worst case is up to 10 charges, not exactly 10.
- 2026-12-03 · 2a charge minutes · _Throw for `already_finalized`:_ right (500 → pointless LiveKit retries; a result gives 200). Added: every retry hits the DB again and fake errors hide real outages in the logs.
- 2026-12-03 · 2a charge minutes · _Saving the transcript in Chunk 4:_ right (after the gate; the clamp means the charge never refuses). Added: same transaction; a DB error rolls everything back, including the status, so LiveKit's retry runs cleanly.

- 2026-11-29 · 1e health/keep-alive · _Worker on another server, how do you know it's down:_ didn't know (new concept). Answer: each process reports its own health; `/api/health` must not check the worker, or a worker outage would make the web app look down too.
- 2026-11-29 · 1e health/keep-alive · _200 + error body instead of 503:_ partly ("assumes the DB works"). Added the concrete break: `curl --fail` only fails on status ≥ 400, so keep-alive stays green while the DB is down, no email is sent, and you find out from a tester.
- 2026-11-29 · 1e health/keep-alive · _Why inject `ping`:_ right (fake ping in tests). Added: a real DB can't be made to fail or hang on demand without breaking other tests; the default param keeps the route's call simple, `dbHealthCheck()`.

- 2026-11-24 · 1d login/logout · _Minutes left on the dashboard:_ partly. No new service or query needed (extend the existing Tenant `select` in `getAccountSummary`); the part inside `<Suspense>` runs at request time, only the fallback is prerendered.
- 2026-11-24 · 1d login/logout · _`global` signOut while Supabase is unreachable:_ right (cookies stay, she's still logged in). Added: she sees `/login` and wrongly believes she's logged out; on a shared computer the next person gets her account.
- 2026-11-24 · 1d login/logout · _Why filter on `tenantId` too:_ right (tenant isolation). Added: it's defense in depth, harmless while the code is correct, and returns nothing instead of another tenant's data if a future caller passes a mismatched pair.
