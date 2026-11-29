# Learning tracker

Claude reads this to decide what to explain (skip **owned** concepts) and what it may write for you (a pattern marked **owned** moves to the delegate zone).

Status: `new` (not done yet) · `practiced` (done once, with help) · `owned` (done it, can explain it without notes; set by Karim after a teach-back in `/ship-user`)

Seeded from the decisions log. Adjust the statuses honestly; only you can promote something to `owned`.

| Concept / pattern                                                        | Status    | Evidence (file, PR or commit)                          |
| ------------------------------------------------------------------------ | --------- | ------------------------------------------------------ |
| Zod env validation, fail at build                                        | practiced | `src/env.ts`                                           |
| Route Handler (`app/api/*/route.ts`)                                     | practiced | `/api/health`, `/auth/confirm`                         |
| Prisma migrations (`migrate dev` / `deploy`), RLS by hand                | practiced | init migration                                         |
| Vitest integration harness (`_test` guard, truncate, serial)             | practiced | `tests/integration/`                                   |
| Interactive `$transaction` + conditional `updateMany` claim              | practiced | `onboardTenant`                                        |
| READ COMMITTED visibility / "on conflict, re-read"                       | practiced | `onboardTenant`                                        |
| Supabase SSR auth: `getClaims`, `verifyOtp` + `token_hash`               | practiced | `/auth/confirm`                                        |
| Server Component page (data loaded on the server)                        | practiced | `signup/page.tsx` (invite check on load)               |
| Server Actions + `useActionState` forms                                  | practiced | `signup/actions.ts`, `login/actions.ts`                |
| Proxy (`src/proxy.ts`, formerly middleware) session refresh              | practiced | `src/proxy.ts`, `lib/supabase/proxy.ts`                |
| Adapter pattern: wrap a vendor SDK, unit-test the mapping                | practiced | `log-in-adapter.ts`, `sign-up-adapter.ts`              |
| Ports & adapters: inject vendor capabilities into services               | practiced | `signUpWithInvite(fields, { signUp })`                 |
| Expand → migrate → contract migrations on live data                      | new       | after beta data exists                                 |
| Protected pages (`requireAuthContext` in a page loader), logout          | practiced | `dashboard/page.tsx`, `auth/actions.ts` (PR #14)       |
| Cache Components: `<Suspense>`, `connection()`, prefetch vs request time | practiced | `require-auth-context.ts` (PR #14)                     |
| Tenant-scoped service reads (`id` + `tenantId`, cross-tenant test)       | practiced | `account-service.ts` (PR #14)                          |
| Health check: DB ping + timeout (`Promise.race`), 503 for monitors       | practiced | `health-service.ts` (PR #20)                           |
| Monitoring a separate process (worker health, alerts)                    | new       | Chunk 4                                                |
| **Design:** contract from rules (types, signature, tests), scored /4     | new       | first: `finalizeSession` (2a)                          |
| **Design:** design note (data flow, transactions, concurrency, queries)  | new       | 2a: finalize steps designed with guidance (2026-11-30) |
| **Design:** scoping a slice (Done Gate, split, what to park)             | new       | 2b                                                     |
| Postgres concurrency under load (`Promise.all` races)                    | new       | Chunk 2                                                |
| LiveKit tokens, rooms, webhooks                                          | new       | Chunk 4                                                |
| Voice agent pipeline (STT → LLM → TTS)                                   | new       | Chunk 4                                                |
| Background jobs / retries (Inngest)                                      | new       | Chunk 5                                                |
| LLM structured outputs                                                   | new       | Chunk 5                                                |

## Teach-back log

Short answers you gave in `/ship-user`, kept so you can see progress. Newest first.

- 2026-11-29 · 1e health/keep-alive · _Worker on another server, how do you know it's down:_ didn't know (new concept). Answer: each process reports its own health; `/api/health` must not check the worker, or a worker outage would make the web app look down too.
- 2026-11-29 · 1e health/keep-alive · _200 + error body instead of 503:_ partly ("assumes the DB works"). Added the concrete break: `curl --fail` only fails on status ≥ 400, so keep-alive stays green while the DB is down, no email is sent, and you find out from a tester.
- 2026-11-29 · 1e health/keep-alive · _Why inject `ping`:_ right (fake ping in tests). Added: a real DB can't be made to fail or hang on demand without breaking other tests; the default param keeps the route's call simple, `dbHealthCheck()`.

- 2026-11-24 · 1d login/logout · _Minutes left on the dashboard:_ partly. No new service or query needed (extend the existing Tenant `select` in `getAccountSummary`); the part inside `<Suspense>` runs at request time, only the fallback is prerendered.
- 2026-11-24 · 1d login/logout · _`global` signOut while Supabase is unreachable:_ right (cookies stay, she's still logged in). Added: she sees `/login` and wrongly believes she's logged out; on a shared computer the next person gets her account.
- 2026-11-24 · 1d login/logout · _Why filter on `tenantId` too:_ right (tenant isolation). Added: it's defense in depth, harmless while the code is correct, and returns nothing instead of another tenant's data if a future caller passes a mismatched pair.
