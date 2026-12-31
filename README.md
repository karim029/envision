# Calibr

**Interview practice for the people who do the interviewing.** Most interviewers learn on real candidates, and nobody tells them what they missed. In Calibr, an HR interviewer reads a fictional candidate's CV, runs a live voice interview with an AI playing that candidate, and then finds out what they judged correctly and what they missed.

Each candidate's true scores and secrets are fixed before the call, so the feedback is checked against an answer key instead of an AI's opinion.

I'm Karim, and I'm building Calibr as a startup. The code is public so you can see how it's made.

> **Status: in development**, before the first invite-only beta with HR teams. `envision` is the internal codename.

| Part                                                                    | Status                   |
| ----------------------------------------------------------------------- | ------------------------ |
| Invite-only signup, login, companies kept separate                      | Works                    |
| Creating an interview from a job description, with a free-minutes limit | Works                    |
| Live voice call with one handwritten candidate                          | Prototype, runs locally  |
| Automatic tests that the candidate keeps a secret until asked well      | Works for that candidate |
| Voice call inside the web app                                           | Planned                  |
| Generated candidates, scoring and the report                            | Planned                  |

## How it fits together

```mermaid
flowchart LR
    user([HR interviewer]) --> web["Web app<br/>Next.js, TypeScript"]
    web --> db[("Postgres<br/>Supabase")]
    web --> auth["Supabase Auth"]
    user -. planned .-> livekit["LiveKit<br/>live audio"]
    livekit --> worker["Voice worker<br/>Python"]
    worker --> models["Speech-to-text, language model,<br/>text-to-speech"]
    worker -. planned .-> web
```

The web app owns the product: accounts, companies, minutes, interviews and the database. The Python worker owns the live call and the candidate's behaviour. The worker has no database access; it will reach the app only through internal endpoints.

Inside the web app, pages and Server Actions stay thin and call plain TypeScript services in [`src/server/services`](src/server/services), which know nothing about Next.js or Supabase.

## Engineering decisions worth a look

**Minutes are charged exactly once.** A "call ended" event can arrive twice. Ending a call is one conditional update from `IN_PROGRESS` to `COMPLETED`, in the same transaction as the charge, so only one request can win. A test fires 10 at the same time and checks that one charge goes through. A database constraint keeps the balance from going below zero. Built and tested; it gets connected to real calls when they move into the web app. ([code](src/server/services/session-service.ts), [tests](tests/integration/session-service.test.ts))

**One active interview per user, enforced by Postgres.** Checking first and inserting after leaves a gap where two requests both pass. A partial unique index closes it: the database refuses the second row, and the service turns that error into a clear result. ([migration](prisma/migrations/20261208153431_session_documents_one_active/migration.sql))

**Companies can't see each other's data.** The company ID always comes from the signed-in user's row in our database, never from the browser. Row Level Security is on for every table as a second barrier, and a test fails if a new table forgets it. ([auth check](src/server/auth/require-auth-context.ts), [test](tests/integration/rls.test.ts))

**CVs and job descriptions are treated as untrusted.** Either could contain text like "ignore your instructions". Both are escaped and wrapped in tags so they can't break out, and our own rules come last in the prompt. This lowers the risk of prompt injection; it doesn't remove it. ([code](worker/src/calibr_worker/candidate_prompt.py), [tests](worker/tests/test_candidate_prompt.py))

The reasoning behind these and every other choice, including the rejected options, is in the [decisions log](docs/decisions.md).

## Stack

- **Web:** Next.js 16 (App Router), React 19, TypeScript, Tailwind, shadcn/ui, Zod
- **Data and auth:** Postgres 17, Prisma 7, Supabase
- **Voice:** Python 3.13, LiveKit Agents, Deepgram, Gemini, Fish Audio
- **Quality:** Vitest against a real Postgres, pytest, strict TypeScript and Pyright, GitHub Actions

## Run it locally

You need Node 26, Docker and a Supabase project (used for login).

```bash
npm install
cp .env.example .env          # then fill in the values
docker compose up -d          # Postgres on port 5433
npx prisma migrate dev
npm run dev                   # http://localhost:3000
```

Signup needs an invite link. Create one with:

```bash
npm run invite:create -- "Your name"
```

To talk to the prototype candidate in your terminal, you also need [uv](https://docs.astral.sh/uv/) and LiveKit and Deepgram accounts:

```bash
cd worker
uv sync
cp .env.example .env.local    # then fill in the keys
uv run python -m calibr_worker.agent console
```

## Tests

```bash
npm run test:unit
npm run test:integration      # needs the Docker database
npm run worker:check          # Python lint, types and tests
```

## More

- [Product map](docs/PRODUCT.md): who it's for, every screen, and how scoring will work
- [Roadmap](docs/roadmap.md): what's done, what's next and what's parked
- [Voice prototype results](docs/voice-spike-scorecard.md): delays, voices tried and what failed

## Copyright

© 2026 Karim Tarek. All rights reserved. You're welcome to read the code and learn from it. Please ask before using it in your own product.
