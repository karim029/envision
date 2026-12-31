# Calibr — Build Plan (Chunks 0–6)

Build strictly in order. A chunk is done when its **Done Gate** passes. Progress lives in `roadmap.md`.

## Chunk 0: Repo foundation, env safety & CI

- **Goal:** Next.js TS project, Zod `src/env.ts`, `/api/health`, Vitest with one real unit test, GitHub Actions `ci.yml` on every push & PR (`format:check`, `typecheck`, `lint`, `test:unit`, `build`). Web deploys via Vercel GitHub integration.
- **Done Gate:** Pushing a branch runs CI cleanly; `/api/health` responds on the Vercel preview URL.

## Chunk 1: Schema, migrations & tenant onboarding

- **Goal:** Prisma v7 config (`DATABASE_URL` pooler :6543 runtime, `DIRECT_URL` :5432 migrations), init migration (`Tenant`, `User`, `InterviewSession`, `HrEvaluation`, `Invite`), Supabase Auth (`/auth/confirm` via `verifyOtp` + `token_hash`, invite signup, login, password reset), `requireAuthContext()`, atomic `onboardingService`. CI gains `test:integration` (Postgres service + `migrate deploy`); add `deploy.yml` (migrations on push to `main`) and `keep-alive.yml` (ping production `/api/health` every 3 days).
- **Done Gate:** Integration test: signup with a valid invite creates a `DEMO` tenant (30 min) + `ADMIN` user and marks the invite used; unknown, used and expired invites are rejected; two simultaneous signups on one invite → exactly one succeeds.

## Chunk 2: Session lifecycle & minute guardrail (finalize-once)

- **Goal:** `billingService`: atomic minute deduction (conditional `updateMany`) and state transitions `PENDING → IN_PROGRESS → COMPLETED → GRADED | GRADING_FAILED`. Repeat finalize calls match 0 rows and deduct nothing.
- **Settled (roadmap 2026-11-30):** cap the call at `min(planCap, balance)` in Chunk 4 + clamp the deduction to the balance at finalize, backed by a DB `CHECK`. Creating sessions moved to Chunk 4 (4a).
- **Done Gate:** 10 concurrent `Promise.all` finalize calls for one session deduct once and `minutesBalance` never goes negative.

## Chunk 3: Document parsing & candidate persona

- **Goal:** In-memory CV parser (PDF only, `unpdf` called directly inside `parseCv`, its errors translated to our result type; size limit, reject `< 100` extracted chars); JD is pasted text with length validation; XML-delimited persona prompt builder (`<candidate_cv>`, `<job_description>`). See roadmap 2026-12-03 (D6).
- **Done Gate:** Unit tests cover scanned-PDF rejection, prompt-injection containment, strict persona instructions.

## Chunk 4: Live voice call

- **Goal:** 4b English voice spike on the laptop with **one handwritten candidate case** that has a hidden fact, then a text-only persona harness that checks, on full-length conversations, that the candidate keeps the secret until a good question unlocks it (pass mark: at most 5 leaks in 100 interviews); 4c mic permission + level check, `POST /api/livekit/token` (balance > 0, max 1 active session per user, `emptyTimeout: 60`, `maxParticipants: 2`), call page with countdown and a 1-min warning before the 20-min `DEMO` cutoff (45 min `PRO`), `DEMO` balance raised from 30 to 90 minutes; 4d `POST /api/webhooks/livekit` (signature verified) + transcript; 4e worker deploy + cutoff. The Python worker in `worker/` owns the persona prompt and reaches our data only through internal Next.js endpoints (decisions 2026-12-15).
- **Done before the 2026-12-24 change:** 4a new-interview page (paste JD + upload CV → `PENDING` session). It feeds the call until 5a replaces the upload; the upload returns as optional in 5d.
- **Done Gate:** Complete a live mock interview in the browser, watch the countdown, hang up (or hit cutoff), verify transcript + minute deduction in Postgres.

## Chunk 5: Candidate cases, grading & report

- **Goal:** scoring model in `docs/PRODUCT.md` ("How the interviewer is scored"), changed 2026-12-29.
  - **5a** the candidate case (shape, storage, the hidden part kept on the server): true scores, pattern, surface and deeper answers, 0–2 secrets. Sample roles with handwritten cases, setup page without CV upload, briefing screen. The persona harness starts checking deeper answers here.
  - **5b** the tester scores the candidate + Inngest `interview/completed` job → Gemini structured-output grader that answers yes/no checks with quotes → code turns them into the Questions and Judgement scores → evaluation, or `GRADING_FAILED` with a UI retry → report page. Uses the starting weights and an 80% hiring bar. The grader labels each secret uncovered, missed or given away.
  - **5c** generator: code picks the scores and pattern, the AI writes the case, code validates it, with a clear error when it fails. Each candidate gets their own way of dodging, never shared example lines. A pasted JD becomes a saved job with its own weights; Settings holds the hiring bar.
  - **5d** optional CV upload, with a required checkbox that the personal details are fictional.
- **If time runs short, cut from the end:** 5d first, then Settings.
- **Before 5a:** the HR expert checks the patterns. **Before 5b:** she checks the question levels and the 1–5 descriptions, and scores 5–10 transcripts by hand to compare the grader against.
- **Done Gate:** From a sample role and from a saved job, a tester reads the briefing, finishes a call, scores the candidate, and gets a report with a Questions score (a quote for each level), a Judgement score against the true scores, and which secrets they uncovered or missed. A test proves the hidden part never reaches the browser before the report. The grader agrees with the hand-scored transcripts at the level set at the 5b `/kickoff`.

## Chunk 6: Observability & beta launch

- **Goal:** 6 funnel events (`tenant_created`, `candidate_prepared`, `mic_check_completed`, `interview_started`, `interview_ended`, `grading_completed`) + structured logs `{ level, event, tenantId, sessionId, roomSid }` in PostHog; password reset. Karim reads about 10 generated cases before anyone is invited.
- **Done Gate:** All 6 events and server exceptions appear during an end-to-end run; invite the first 5–10 HR testers.
