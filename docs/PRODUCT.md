# Calibr product map

What Calibr is, who it's for, and every screen and component it has or will have. `docs/BUILD_PLAN.md` says **when** things get built, `docs/DESIGN.md` **how they look**, `docs/decisions.md` **what was decided**. This file says **what exists and why**. Karim makes every product decision here; update it with `/product`. A screen, component or feature that isn't on this map gets pushed back at `/kickoff`.

## Product

**Calibr is interview practice for HR interviewers.** Most interviewers learn on real candidates: they accept vague answers, ask leading questions and miss red flags, and nobody tells them. In Calibr, the interviewer picks a sample role or pastes a real job description, reads a fictional candidate's CV, and runs a live voice screening interview with an AI playing that candidate. The candidate may seem better or worse than they are, may be hiding something, and opens up only to specific, respectful questions. The interviewer then scores the candidate, and the report compares those scores with the truth, reveals what was hidden, and shows how well they asked. The promise: **a safe place to practise the interview before the real one, with honest feedback.**

|           | MVP (invite-only, 5–10 HR testers, agencies and in-house)                                                          | Later                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Access    | Single-use invite links sent by the owner                                                                          | Public signup on auth we own (D10)                     |
| Account   | One user per account; company features out of sight                                                                | Team members, manager-assigned practice                |
| Plan      | `DEMO`: 90 minutes, calls capped at 20 min                                                                         | `PRO` + billing: 45-min calls                          |
| Role      | A sample role, or a pasted JD that becomes a saved job with its own weights                                        | ATS import (backlog)                                   |
| Candidate | Generated CV, or an optional upload with fictional personal details; 4 patterns, some straightforward; 0–2 secrets | More patterns, difficulty levels                       |
| Interview | One stage: HR screening, in English                                                                                | Arabic and mixed Arabic-English; HR and manager rounds |
| Mode      | Blind Challenge                                                                                                    | Targeted Drill, offered from the report                |
| Company   | One setting: the hiring bar, starts at 80%                                                                         | Company-wide default weights                           |
| Feedback  | One report per interview: the reveal, a Questions score and a Judgement score, with quotes                         | Progress trends across interviews                      |

## How a candidate is made

**Role** (JD + weights) + **pattern** + **personality** + new details → **candidate case**, saved before the call. Code picks the numbers, the AI writes a person who fits them.

1. **Pick the result:** clearly above the company's hiring bar, close to it, or clearly below. Close calls teach the most.
2. **Pick a pattern** (our archetypes): how the candidate seems compared with how good they are. First four, to be checked with the HR expert:
   - **Great talker:** sounds strong, little behind it. Trains digging deeper.
   - **Quiet expert:** short, flat answers, but very good. Trains drawing people out.
   - **Credit taker:** always says "we". Trains asking "what was your part?"
   - **One weak spot:** strong except in one competency. Trains covering all five.
   - Some candidates have **no pattern**: what you see is what you get.
3. **Set a true score (1–5) for each competency** that fits both. With the role's weights they give the candidate's true total, e.g. 65%.
4. **Write two layers per competency:** a surface answer, and a deeper one that only a good, neutral question reveals. Asking twice is not enough, and a leading question never unlocks it.
5. **Add 0–2 secrets** (hidden facts), such as the reason for a career gap or leaving without notice, each with its clue in the CV and what unlocks it. Finding a secret must **never require an unfair question**: the reason for a gap can't be an illness or a pregnancy.

- The CV is generated, or uploaded by the tester with fictional personal details (they confirm this with a checkbox).
- Every interview gets a new case, even for the same role. A tester's recent patterns are not repeated.
- The hidden part (true scores, pattern, deeper answers, secrets) never reaches the browser before the report.

## How the interviewer is scored

The five competencies and their starting weights come from an HR expert's interview scorecard: job knowledge 30, problem solving 25, communication 20, teamwork 15, adaptability 10. Weights are edited per saved job. The role's weights and the hiring bar are copied when the interview starts, so later edits never change an old report.

**After the call the tester scores the candidate** from 1 to 5 on each competency (the % is shown next to it), with optional notes that are never scored. The report then shows two separate scores:

**1. Questions: how well did they test each competency?** Score % = sum of (level × weight) ÷ 5, with a quote for each level.

| Level | What the interviewer did                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------ |
| 1     | Never tested it (marked "Not tested")                                                                  |
| 2     | Only a general, yes/no or leading question                                                             |
| 3     | Asked for a real example but got part of the story                                                     |
| 4     | Got the full story: situation, the candidate's own action, result                                      |
| 5     | Also checked it (numbers, proof, "what was your part?") and reached the deeper answer, if there is one |

Levels are given for what the interviewer asked, never for something the candidate volunteered. A complete first answer needs no follow-up. The number of follow-ups is never rewarded.

**2. Judgement: how close are their scores to the true ones?** Exact = the full weight, 1 point off = half, 2 or more off = zero. The hiring decision has its own line: "You scored him 82% (hire). His true score is 65%, below your 80% bar."

**Shown, never scored:** secrets **uncovered** (a question earned it), **missed**, or **given away** (the candidate said it without being asked, so the tester gets no credit), missed follow-ups, the likely rating mistake (one strong impression lifting every score, too generous, too strict, all 3s), and a warning for unfair questions (family, pregnancy, health, age…).

The grader answers simple checks with a quote ("did they ask for a real example?"); code turns them into levels and scores. The research behind this is in `docs/decisions.md` (2026-12-29).

## Core journey

**Invite** → **Signup** → **Check email** → **Log in** → **Dashboard** → **New interview** (pick a sample role or a saved job, or paste a JD) → **Preparing the candidate** → **Briefing** (read the JD and CV) → **Mic check** → **Live call** (CV available, countdown, 1-min warning, cutoff at 20 min) → **Score the candidate** (1–5 per competency) → **Grading** → **Report** → **New interview** with a different candidate.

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

| Screen (route)                    | Purpose                                         | Data shown                                                                                                                                                          | Main action                  | States                                                                                                                                                    | Status                                                    |
| --------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Landing `/`                       | Say what Calibr is to a visitor                 | –                                                                                                                                                                   | Log in                       | static                                                                                                                                                    | next, before the beta                                     |
| Signup `/signup` (invite link)    | Turn an invite into an account                  | Invite valid or not (checked on load)                                                                                                                               | Create account               | Err: bad/used/expired invite, field errors · S → check email                                                                                              | done                                                      |
| Check email `/signup/check-email` | Tell the user to confirm their email            | –                                                                                                                                                                   | Back to log in               | static                                                                                                                                                    | done                                                      |
| Log in `/login`                   | Get back in                                     | –                                                                                                                                                                   | Log in                       | Err: wrong credentials, field errors · S → dashboard                                                                                                      | done                                                      |
| Auth error `/auth/error`          | Explain a failed email link                     | –                                                                                                                                                                   | –                            | static                                                                                                                                                    | done, restyle next                                        |
| Onboarding lock `/onboarding`     | Stop a half-created account safely              | –                                                                                                                                                                   | Log out                      | static                                                                                                                                                    | done                                                      |
| Dashboard `/dashboard`            | Home: start practising, see where you stand     | Minutes left; past interviews (open question)                                                                                                                       | New interview                | E: no interviews yet → New interview · L: skeleton · Err + retry                                                                                          | not built (S1 shell)                                      |
| New interview `/interviews/new`   | Choose the role to interview for                | Sample roles, saved jobs with their weights, minutes left                                                                                                           | Start interview              | E: no saved jobs yet · Err: JD too short/long, weights don't add up to 100, bad CV file, out of minutes, a call already active · L: preparing a candidate | JD + CV logic done (4a); upload returns as optional in 5d |
| Briefing                          | Read up before the call, as in a real interview | JD, the candidate's CV, the competencies and weights. Never what is hidden                                                                                          | Continue to mic check        | L · Err + retry                                                                                                                                           | not built                                                 |
| Mic check                         | Make sure the mic works before the call starts  | Live input level                                                                                                                                                    | Join the call                | Err: mic blocked, no device · S → live call                                                                                                               | not built                                                 |
| Live interview `/interviews/[id]` | Run the interview (pick I2)                     | Transcript, timer, minutes left, the candidate's CV; JD topics and grading criteria (open question)                                                                 | End interview                | L: connecting · Err: slots busy, disconnected · 1-min warning · cutoff                                                                                    | placeholder                                               |
| Score the candidate               | Commit to a judgement before the reveal         | The 5 competencies with weights and score descriptions, the CV, the tester's running total                                                                          | Submit scores                | Err: a competency not scored · S → report                                                                                                                 | not built                                                 |
| Report                            | Reveal the truth and score the interviewer      | Questions and Judgement scores with quotes, their scores next to the true ones, hiring decision, pattern, secrets uncovered, missed or given away, unfair questions | Interview a new candidate    | L: grading in progress · Err: grading failed + retry · S                                                                                                  | not built                                                 |
| Settings                          | Set the company's hiring bar                    | Hiring bar (starts at 80%)                                                                                                                                          | Save                         | Err: not a valid % · S: saved                                                                                                                             | not built                                                 |
| Password reset (2 screens)        | Recover a forgotten password                    | –                                                                                                                                                                   | Send link · Set new password | Err: rate limited, weak password · S → dashboard                                                                                                          | not built                                                 |

## Components

★ = signature component: what testers remember, so it gets the most design attention.

| Component                                              | Used by                                        | Status              |
| ------------------------------------------------------ | ---------------------------------------------- | ------------------- |
| `Logo` (`components/logo.tsx`)                         | Auth pages, app shell                          | done                |
| `AuthLayout` + product showcase (`auth-panel.tsx`)     | Login, signup, check-email, onboarding         | done                |
| `LogOutButton`                                         | Onboarding, app shell account menu             | done                |
| App shell (sidebar: nav, minutes meter, account)       | Every signed-in page except the live interview | not built           |
| Minutes meter                                          | App shell, live interview top bar              | not built           |
| Status dot + label                                     | Past interviews, report                        | with the first list |
| Role picker (sample roles + saved jobs)                | New interview                                  | not built           |
| Weights editor (adds up to 100%)                       | New interview                                  | not built           |
| Candidate scoring form (1–5 per competency)            | Score the candidate                            | not built           |
| Candidate CV                                           | Briefing, live interview, score the candidate  | not built           |
| Mic level meter                                        | Mic check                                      | not built           |
| Call timer + 1-min warning                             | Live interview top bar                         | not built           |
| ★ **Live Transcript + TopicChecklist**                 | Live interview (report: open question)         | not built           |
| ★ **Report** (reveal + Questions and Judgement scores) | Report page                                    | not built           |
| shadcn primitives (`components/ui/`)                   | Everywhere                                     | in use              |

## Growth slots (never built in the MVP)

These only guide structure: each one names the place it would plug in, so the MVP leaves room for it without building it.

| Slot             | Where it would plug in                                                       | Already true in the MVP                                                                     |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Targeted Drill   | A "practise this" action in the report: a short call on one weak competency  | The pattern is chosen by us, so it can be chosen on purpose                                 |
| Interview stages | A stage choice on New interview, each with its own focus and scoring         | Nothing yet; adding a stage to the session later is a small migration                       |
| Arabic           | A language choice on New interview                                           | The voice vendors are swappable in the worker                                               |
| Team members     | A "Team" section in Settings; team invites = `Invite` + `tenantId` (backlog) | `tenantId` on every row, `role` on `User`, minutes and the hiring bar belong to the company |
| `PRO` + billing  | A new plan-config map entry + a "Plan & billing" section in Settings         | `planTier` enum, `minutesBalance` on `Tenant`                                               |
| Company weights  | A default-weights section in Settings, used by new saved jobs                | Weights live on each saved job                                                              |
| Progress trends  | A dashboard section + a "since last time" line in the report                 | One evaluation per session                                                                  |

## Tester-delight picks

None yet. `/product ideas <screen>` suggests small touches that don't grow the product. Picks are listed here with their chunk; the rest go to the roadmap backlog with the trigger "a tester asks for it".

## Open product questions

- **For the HR expert, before 5a:** which types of candidates fool interviewers most often? Her answer may replace some of the four patterns.
- **For the HR expert, before 5b:** would she rate an interviewer with our five question levels? What does each score from 1 to 5 look like for each competency?
- **Is 20 minutes enough?** Five competencies plus up to two secrets is under 3 minutes each, and an untested one scores 1. Time the first real calls; go to 30 if a good interviewer can't cover all five.
- **Is full / half / zero the right Judgement rule?** Our starting guess. Tuned with the 5–10 transcripts scored by hand.
- **Sample roles:** which ones, and how many?
- **Report contents:** include the full transcript? How is it stored, for how long, and what does the tester agree to?
- **JD topics and grading criteria during the call (pick I2):** do they stay on screen? They may give away what the interviewer should ask. If the topics stay, who ticks them?
- **Mic check and scoring the candidate:** screens of their own, or the first and last state of the live interview?
- **Past interviews:** on the dashboard, or on their own Interviews page (the S1 nav shows both)?
- **Out of minutes:** what does a tester do next (get in touch, owner adds minutes by hand)?
- **Landing page:** written first for HR testers or for portfolio visitors?
