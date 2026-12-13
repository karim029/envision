# Calibr product map

What Calibr is, who it's for, and every screen and component it has or will have. `docs/BUILD_PLAN.md` says **when** things get built, `docs/DESIGN.md` **how they look**, `docs/roadmap.md` **what was decided**. This file says **what exists and why**. Karim makes every product decision here; update it with `/product`. A screen, component or feature that isn't on this map gets pushed back at `/kickoff`.

## Product

**Calibr is interview practice for HR interviewers.** Most interviewers learn on real candidates: shallow follow-ups, leading or biased questions, missed STAR probing and drifting away from the job's needs cost good hires, and nobody tells the interviewer. In Calibr, the interviewer pastes a real job description and uploads a CV. They then run a live voice interview with an AI candidate built from both, and get graded on their questioning technique (depth, bias avoidance, STAR probing, JD alignment) with a level from Junior to Lead. The promise: **a safe place to practise the interview before the real one, with honest feedback.**

|           | MVP (invite-only beta, 5–10 HR testers)             | Vision (after the beta)               |
| --------- | --------------------------------------------------- | ------------------------------------- |
| Access    | Single-use invite links sent by the owner           | Public signup on auth we own (D10)    |
| Account   | One user per company account, the `ADMIN`           | Team members                          |
| Plan      | `DEMO`: 30 minutes, calls capped at 10 min          | `PRO` + billing: 45-min calls         |
| Inputs    | JD pasted, CV uploaded as PDF, for every interview  | Saved JDs; ATS import (backlog)       |
| Interview | English voice call, one realistic candidate persona | Difficulty presets and persona tweaks |
| Feedback  | One report per interview: level + 4 dimensions      | Progress trends across interviews     |
| Support   | Owner fixes accounts and minutes by hand            | Owner admin page (backlog)            |

## Core journey

**Invite** (owner runs `npm run invite:create`) → **Signup** → **Check email** → confirm link → **Log in** → **Dashboard** → **New interview** (paste JD, upload CV, Start) → **Mic check** → **Live call** (countdown, 1-min warning, cutoff at 10 min) → **Grading** (background, Inngest) → **Report** → **Dashboard**.

Edge paths (each needs a clear message and a way forward, never a dead end):

| Path              | Where it happens                      | What the tester sees and can do                                                    | Status             |
| ----------------- | ------------------------------------- | ---------------------------------------------------------------------------------- | ------------------ |
| Out of minutes    | New interview (`out_of_minutes`)      | A form error; the next step is an open question                                    | error done (4a)    |
| All slots busy    | Token request (6th concurrent call)   | "All interview slots are busy, try again in a few minutes"                         | chunk 4c           |
| Mic blocked       | Mic check                             | How to allow the microphone, then retry. Nothing is charged (session is `PENDING`) | chunk 4c           |
| Grading failed    | Report (`GRADING_FAILED`)             | What happened + a retry button                                                     | chunk 5            |
| Onboarding lock   | `/onboarding` (account has no `User`) | "Your account isn't set up yet", get in touch, Log out. Owner fixes it by hand     | done               |
| Email link failed | `/auth/error`                         | The link expired or was used. No action yet                                        | done, restyle next |

## Screens

States: **E** empty · **L** loading · **Err** error · **S** success. "–" = doesn't apply.

| Screen (route)                    | Purpose                                        | Data shown                                                         | Main action                  | States                                                                                          | Status                        |
| --------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------- |
| Landing `/`                       | Say what Calibr is to a visitor                | –                                                                  | Log in                       | static                                                                                          | next, before the beta         |
| Signup `/signup` (invite link)    | Turn an invite into an account                 | Invite valid or not (checked on load)                              | Create account               | Err: bad/used/expired invite, field errors · S → check email                                    | done                          |
| Check email `/signup/check-email` | Tell the user to confirm their email           | –                                                                  | Back to log in               | static                                                                                          | done                          |
| Log in `/login`                   | Get back in                                    | –                                                                  | Log in                       | Err: wrong credentials, field errors · S → dashboard                                            | done                          |
| Auth error `/auth/error`          | Explain a failed email link                    | –                                                                  | –                            | static                                                                                          | done, restyle next            |
| Onboarding lock `/onboarding`     | Stop a half-created account safely             | –                                                                  | Log out                      | static                                                                                          | done                          |
| Dashboard `/dashboard`            | Home: start practising, see where you stand    | Company name, email, minutes left; past interviews (open question) | New interview                | E: no interviews yet → New interview · L: skeleton · Err + retry                                | next (S1 shell)               |
| New interview `/interviews/new`   | Collect the JD and CV for one interview        | Minutes left                                                       | Start interview              | Err: JD too short/long, 5 CV reasons, out of minutes, a call already active · L: pending submit | logic done (4a), restyle next |
| Mic check                         | Make sure the mic works before the call starts | Live input level                                                   | Join the call                | Err: mic blocked, no device · S → live call                                                     | chunk 4c                      |
| Live interview `/interviews/[id]` | Run the interview (pick I2)                    | Transcript, timer, minutes left, JD topics, grading criteria       | End interview                | L: connecting · Err: slots busy, disconnected · 1-min warning · cutoff                          | placeholder; chunk 4c         |
| Report                            | Show how well the HR user interviewed          | Level, 4 dimensions with feedback                                  | Back to dashboard            | L: grading in progress · Err: grading failed + retry · S                                        | chunk 5                       |
| Settings                          | Account basics (contents: open question)       | –                                                                  | –                            | –                                                                                               | open question                 |
| Password reset (2 screens)        | Recover a forgotten password                   | –                                                                  | Send link · Set new password | Err: rate limited, weak password · S → dashboard                                                | chunk 6                       |

## Components

★ = signature component: what testers remember, so it gets the most design attention.

| Component                                          | Used by                                        | Status              |
| -------------------------------------------------- | ---------------------------------------------- | ------------------- |
| `Logo` (`components/logo.tsx`)                     | Auth pages, app shell                          | done                |
| `AuthLayout` + product showcase (`auth-panel.tsx`) | Login, signup, check-email, onboarding         | done                |
| `LogOutButton`                                     | Onboarding, app shell account menu             | done                |
| App shell (sidebar: nav, minutes meter, account)   | Every signed-in page except the live interview | next (dashboard)    |
| Minutes meter                                      | App shell, live interview top bar              | next (dashboard)    |
| Status dot + label                                 | Past interviews, report                        | with the first list |
| CV upload (drag and drop)                          | New interview                                  | next (restyle)      |
| Mic level meter                                    | Mic check                                      | chunk 4c            |
| Call timer + 1-min warning                         | Live interview top bar                         | chunk 4c            |
| ★ **Live Transcript + TopicChecklist**             | Live interview (report: open question)         | chunk 4c            |
| ★ **Report** (level summary + dimension feedback)  | Report page                                    | chunk 5             |
| shadcn primitives (`components/ui/`)               | Everywhere                                     | in use              |

## Growth slots (never built in the MVP)

These only guide structure: each one names the place it would plug in, so the MVP leaves room for it without building it.

| Slot            | Where it would plug in                                                         | Already true in the MVP                                                      |
| --------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Team members    | A "Team" section in Settings; team invites = `Invite` + `tenantId` (backlog)   | `tenantId` on every row, `role` on `User`, minutes belong to the company     |
| `PRO` + billing | A new plan-config map entry + a "Plan & billing" section in Settings           | `planTier` enum, `minutesBalance` on `Tenant`, one plan-config map (from 4c) |
| Saved JDs       | A "use a saved JD" choice on New interview; later its own nav item             | The JD text is stored per session                                            |
| Progress trends | A dashboard section (level over time) + a "since last time" line in the report | One evaluation per session; the stored shape is decided in Chunk 5           |

## Tester-delight picks

None yet. `/product ideas <screen>` suggests small touches that don't grow the product. Picks are listed here with their chunk; the rest go to the roadmap backlog with the trigger "a tester asks for it".

## Open product questions

- **Mic check:** a screen of its own, or the first state of the live interview screen?
- **JD topics checklist (pick I2):** where do the topics come from, and what ticks them: the HR user by hand, or automatically? Automatic means extra LLM work during the call, which is a scope risk.
- **Right after the call:** does the user land on the report in a "grading" state, or back on the dashboard?
- **Report contents:** include the transcript? Quotes as evidence per dimension? How is the level shown so it doesn't read as the candidate's seniority (also open in DESIGN.md)?
- **Past interviews:** on the dashboard, or on their own Interviews page (the S1 nav shows both)?
- **Settings:** what does it hold in the MVP, or does the nav item wait for a growth slot?
- **Out of minutes:** what does a tester do next (get in touch, owner adds minutes by hand)?
- **Landing page:** written first for HR testers or for portfolio visitors?
