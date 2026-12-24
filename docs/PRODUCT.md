# Calibr product map

What Calibr is, who it's for, and every screen and component it has or will have. `docs/BUILD_PLAN.md` says **when** things get built, `docs/DESIGN.md` **how they look**, `docs/decisions.md` **what was decided**. This file says **what exists and why**. Karim makes every product decision here; update it with `/product`. A screen, component or feature that isn't on this map gets pushed back at `/kickoff`.

## Product

**Calibr is interview practice for HR interviewers.** Most interviewers learn on real candidates: they accept vague answers, ask leading questions and miss red flags, and nobody tells them. In Calibr, the interviewer picks a sample role or pastes a real job description, reads a fictional candidate's CV, and runs a live voice screening interview with an AI playing that candidate. The candidate may be hiding something and opens up only to specific, respectful questions. The report then reveals what was hidden, what the interviewer uncovered or missed, and how well they asked. The promise: **a safe place to practise the interview before the real one, with honest feedback.**

|           | MVP (invite-only, 5–10 HR testers, agencies and in-house)             | Later                                                  |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| Access    | Single-use invite links sent by the owner                             | Public signup on auth we own (D10)                     |
| Account   | One user per account; company features out of sight                   | Team members, manager-assigned practice                |
| Plan      | `DEMO`: 30 minutes, calls capped at 10 min                            | `PRO` + billing: 45-min calls                          |
| Role      | Pasted JD or a sample role                                            | Saved JDs; ATS import (backlog)                        |
| Candidate | Always fictional: generated CV, 3–4 archetypes, some clean candidates | More archetypes, difficulty levels                     |
| Interview | One stage: HR screening, in English                                   | Arabic and mixed Arabic-English; HR and manager rounds |
| Mode      | Blind Challenge                                                       | Targeted Drill, offered from the report                |
| Feedback  | One report per interview: reveal + skill scores with quotes           | Progress trends across interviews                      |

## How a candidate is made

**Role** (JD) + **archetype** + **personality** + new details → **candidate case**, saved before the call.

- A case holds the CV, 1–2 hidden facts (or none), the clue for each in the CV, and what unlocks it.
- The candidate stays vague until a question is specific enough. Asking twice is not enough.
- The hidden part never reaches the browser before the report.
- A tester's recent archetypes are not repeated.

## Core journey

**Invite** → **Signup** → **Check email** → **Log in** → **Dashboard** → **New interview** (paste a JD or pick a sample role) → **Preparing the candidate** → **Briefing** (read the JD and CV) → **Mic check** → **Live call** (countdown, 1-min warning, cutoff at 10 min) → **Verdict** (Pass / Hold / Reject + reason) → **Grading** → **Report** → **New interview** with a different candidate.

Edge paths (each needs a clear message and a way forward, never a dead end):

| Path              | Where it happens                      | What the tester sees and can do                                                    | Status             |
| ----------------- | ------------------------------------- | ---------------------------------------------------------------------------------- | ------------------ |
| Out of minutes    | New interview (`out_of_minutes`)      | A form error; the next step is an open question                                    | error done (4a)    |
| Candidate failed  | Preparing the candidate               | We couldn't prepare a candidate + try again. Nothing is charged                    | not built          |
| All slots busy    | Token request (6th concurrent call)   | "All interview slots are busy, try again in a few minutes"                         | not built          |
| Mic blocked       | Mic check                             | How to allow the microphone, then retry. Nothing is charged (session is `PENDING`) | not built          |
| Grading failed    | Report (`GRADING_FAILED`)             | What happened + a retry button                                                     | not built          |
| Onboarding lock   | `/onboarding` (account has no `User`) | "Your account isn't set up yet", get in touch, Log out. Owner fixes it by hand     | done               |
| Email link failed | `/auth/error`                         | The link expired or was used. No action yet                                        | done, restyle next |

## Screens

States: **E** empty · **L** loading · **Err** error · **S** success. "–" = doesn't apply.

| Screen (route)                    | Purpose                                         | Data shown                                                          | Main action                  | States                                                                                   | Status                                      |
| --------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------- |
| Landing `/`                       | Say what Calibr is to a visitor                 | –                                                                   | Log in                       | static                                                                                   | next, before the beta                       |
| Signup `/signup` (invite link)    | Turn an invite into an account                  | Invite valid or not (checked on load)                               | Create account               | Err: bad/used/expired invite, field errors · S → check email                             | done                                        |
| Check email `/signup/check-email` | Tell the user to confirm their email            | –                                                                   | Back to log in               | static                                                                                   | done                                        |
| Log in `/login`                   | Get back in                                     | –                                                                   | Log in                       | Err: wrong credentials, field errors · S → dashboard                                     | done                                        |
| Auth error `/auth/error`          | Explain a failed email link                     | –                                                                   | –                            | static                                                                                   | done, restyle next                          |
| Onboarding lock `/onboarding`     | Stop a half-created account safely              | –                                                                   | Log out                      | static                                                                                   | done                                        |
| Dashboard `/dashboard`            | Home: start practising, see where you stand     | Minutes left; past interviews (open question)                       | New interview                | E: no interviews yet → New interview · L: skeleton · Err + retry                         | not built (S1 shell)                        |
| New interview `/interviews/new`   | Choose the role to interview for                | Sample roles, minutes left                                          | Start interview              | Err: JD too short/long, out of minutes, a call already active · L: preparing a candidate | JD logic done (4a); CV upload to be removed |
| Briefing                          | Read up before the call, as in a real interview | JD, the candidate's CV. Never what is hidden                        | Continue to mic check        | L · Err + retry                                                                          | not built                                   |
| Mic check                         | Make sure the mic works before the call starts  | Live input level                                                    | Join the call                | Err: mic blocked, no device · S → live call                                              | not built                                   |
| Live interview `/interviews/[id]` | Run the interview (pick I2)                     | Transcript, timer, minutes left, JD topics, grading criteria        | End interview                | L: connecting · Err: slots busy, disconnected · 1-min warning · cutoff                   | placeholder                                 |
| Verdict                           | Commit to a decision before the reveal          | –                                                                   | Submit verdict               | Err: field errors · S → report                                                           | not built                                   |
| Report                            | Reveal what was hidden and score the interview  | Archetype, facts uncovered or missed, skill scores, quotes, verdict | Interview a new candidate    | L: grading in progress · Err: grading failed + retry · S                                 | not built                                   |
| Settings                          | Account basics (contents: open question)        | –                                                                   | –                            | –                                                                                        | open question                               |
| Password reset (2 screens)        | Recover a forgotten password                    | –                                                                   | Send link · Set new password | Err: rate limited, weak password · S → dashboard                                         | not built                                   |

## Components

★ = signature component: what testers remember, so it gets the most design attention.

| Component                                          | Used by                                        | Status              |
| -------------------------------------------------- | ---------------------------------------------- | ------------------- |
| `Logo` (`components/logo.tsx`)                     | Auth pages, app shell                          | done                |
| `AuthLayout` + product showcase (`auth-panel.tsx`) | Login, signup, check-email, onboarding         | done                |
| `LogOutButton`                                     | Onboarding, app shell account menu             | done                |
| App shell (sidebar: nav, minutes meter, account)   | Every signed-in page except the live interview | not built           |
| Minutes meter                                      | App shell, live interview top bar              | not built           |
| Status dot + label                                 | Past interviews, report                        | with the first list |
| Sample role picker                                 | New interview                                  | not built           |
| Candidate CV                                       | Briefing (live interview: open question)       | not built           |
| Mic level meter                                    | Mic check                                      | not built           |
| Call timer + 1-min warning                         | Live interview top bar                         | not built           |
| ★ **Live Transcript + TopicChecklist**             | Live interview (report: open question)         | not built           |
| ★ **Report** (reveal + skill scores)               | Report page                                    | not built           |
| shadcn primitives (`components/ui/`)               | Everywhere                                     | in use              |

## Growth slots (never built in the MVP)

These only guide structure: each one names the place it would plug in, so the MVP leaves room for it without building it.

| Slot             | Where it would plug in                                                       | Already true in the MVP                                                  |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Targeted Drill   | A "practise this" action in the report, for one missed skill                 | The archetype is chosen by us, so it can be chosen on purpose            |
| Interview stages | A stage choice on New interview, each with its own focus and scoring         | Nothing yet; adding a stage to the session later is a small migration    |
| Arabic           | A language choice on New interview                                           | The voice vendors are swappable in the worker                            |
| Team members     | A "Team" section in Settings; team invites = `Invite` + `tenantId` (backlog) | `tenantId` on every row, `role` on `User`, minutes belong to the company |
| `PRO` + billing  | A new plan-config map entry + a "Plan & billing" section in Settings         | `planTier` enum, `minutesBalance` on `Tenant`                            |
| Saved JDs        | A "use a saved JD" choice on New interview; later its own nav item           | The JD text is stored per session                                        |
| Progress trends  | A dashboard section + a "since last time" line in the report                 | One evaluation per session                                               |

## Tester-delight picks

None yet. `/product ideas <screen>` suggests small touches that don't grow the product. Picks are listed here with their chunk; the rest go to the roadmap backlog with the trigger "a tester asks for it".

## Open product questions

- **Scoring (waiting for the HR expert):** which skills are scored, on what scale, and how fairness is flagged. Draft to discuss: facts uncovered, follow-ups on vague answers, coverage of the job's must-haves, question quality, and a separate warning for unfair questions.
- **Archetypes (waiting for the HR expert):** which 3–4 come first?
- **Sample roles:** which ones, and how many?
- **Report contents:** include the full transcript? How is it stored, for how long, and what does the tester agree to?
- **JD topics and grading criteria during the call (pick I2):** do they stay on screen? They may give away what the interviewer should ask. If the topics stay, who ticks them?
- **CV during the call:** visible on the live screen, or only in the briefing?
- **Mic check and verdict:** screens of their own, or the first and last state of the live interview?
- **Past interviews:** on the dashboard, or on their own Interviews page (the S1 nav shows both)?
- **Settings:** what does it hold in the MVP, or does the nav item wait for a growth slot?
- **Out of minutes:** what does a tester do next (get in touch, owner adds minutes by hand)?
- **Landing page:** written first for HR testers or for portfolio visitors?
