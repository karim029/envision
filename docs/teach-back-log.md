# Teach-back log

Short answers you gave in `/ship-user`, kept so you can see progress. Newest first. `/ship-user` adds 1 line per question at the top; the matching status changes go in `docs/LEARNING.md`.

- 2026-12-31 · 4b persona harness · _10 runs gave 2 leaks, 32 gave 16; was the fix luck?_ Right (10 is too small to tell the prompt from chance; two batches agreed). Added: he would have concluded the change made Omar worse; the drop was huge, and the second batch used doubts Omar had never seen.
- 2026-12-31 · 4b persona harness · _Deleting the line that saves Omar's answer:_ mostly right (he forgets his answers and responds differently). Added: no tool warns you, because the code is still valid; only you know what the conversation should be.
- 2026-12-31 · 4b persona harness · _Testing the next candidate:_ right, without help (keep the loop, change the questions and the secret, use an LLM judge). Added: the judge gets the secret too, and is itself checked against answers a person marked.

- 2026-12-29 · 4b voice spike · _Why facts worked better than the dodge rule:_ mostly right (content and a scenario instead of a rule). Added: the rule only said what not to say, and the truth was the only detail he had, so he used it; once the facts run out, he goes back to it.
- 2026-12-29 · 4b voice spike · _`min_delay` from 1.5 to 0.5:_ right (faster, but he interrupts pauses). Added: a latency budget is choosing where to spend the wait, and in an interview interrupting is worse than being a bit slow.
- 2026-12-29 · 4b voice spike · _A leak check that also works for the next candidate:_ partly (more keywords, like "senior teammate"). Corrected: check the meaning with an LLM judge that gets the hidden fact and the answer; the check stays the same and only the fact changes. Keywords stay as a cheap first look.

- 2026-12-16 · 4b worker prompt port · _Why the prompt lives in Python, not built by Next.js:_ partly ("separation of concerns"). Added: code lives with its only user (the live call) and deploys with it; it's tuned with the voice pipeline, the harness tests it without Next.js, and two deploys can't drift out of sync on one rule.
- 2026-12-16 · 4b worker prompt port · _`uv sync` without `--locked` in CI:_ didn't know (new concept), taught. A lock that no longer matches `pyproject.toml` gets re-resolved quietly, so CI goes green on versions you never ran and the committed `uv.lock` is out of date; `--locked` makes it red instead.
- 2026-12-16 · 4b worker prompt port · _A TS grader needs escaping too:_ right (copy it with its own tests). Added: escaping is a technique, not a rule, so a copy doesn't break "one rule in one language"; the same containment tests are the shared spec. A shared package or an HTTP call would couple two deploys to save two lines.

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
