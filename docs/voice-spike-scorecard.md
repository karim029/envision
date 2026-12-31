# Voice spike scorecard (4b)

Measures which voice setup testers get. It is decided by the 2026-12-14 and 2026-12-15 entries in `docs/decisions.md`.
Every run uses the same CV, JD and questions: `worker/spike/` (`script.md`). The latency numbers come from
the `timings:` line the agent logs during each call. Write them here in **milliseconds**.

## Decision rule (from the decisions log)

**Changed 2026-12-29:** the Gemini Live comparison is skipped and the cascade stays (see section 4 and `docs/decisions.md`).
The rule below is the original one.

- The default is the cascade (Deepgram STT → Gemini Flash → TTS).
- Switch to Gemini Live (speech-to-speech) **only if** the cascade's median e2e is still **over ~1.5 s after tuning**,
  or the blind listen clearly prefers Gemini Live.
- The TTS voice is the one that wins the blind listen, unless it costs much more per call.

## 1. Turn-taking tuning (cascade, one TTS)

Change one setting per run. Keep the row that best balances a short gap against no cut-offs.

| Run | Endpointing mode                                                                | `min_delay` | `max_delay` | Median e2e                  | p90 e2e                        | Median end-of-turn | Cut-offs (Q3 pause)                  | Notes                                                                                                                                                                                                                                                                      |
| --- | ------------------------------------------------------------------------------- | ----------- | ----------- | --------------------------- | ------------------------------ | ------------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | default                                                                         | default     | default     | 2,450                       | max 5,690 (6 answers)          | 530                | Turn ended during the pause          | 2026-12-27. Gemini 3.5 Flash-Lite (free tier), thinking not set; first word 550 to 5,000. 3.8 Flash failed with 503s and timeouts                                                                                                                                          |
| 2   | default                                                                         | default     | default     | 1,650                       | max 3,960 (6 answers)          | 530                | Turn ended during the pause          | 2026-12-27. Same, with thinking set to `minimal`. The slowest answer was the one after the Q3 pause                                                                                                                                                                        |
| 3   | dynamic (`alpha` 0.5)                                                           | default     | default     | 3,960                       | max 6,220 (5 answers)          | 1,370              | Turn ended during the pause          | 2026-12-27. Rejected. The wait grew from 760 to 1,880 during the call and was added to every answer. Gemini's first word was also slow (over 4,000 on two answers), so not all of the extra time comes from this setting                                                   |
| 4   | default                                                                         | default     | default     | 1,900                       | max 2,440 (7 answers)          | 530                | Turn ended during the pause          | 2026-12-27. Same settings as run 2. A separate short call paused mid-sentence in Q2 (1.8 s): the turn ended after 1.6 s                                                                                                                                                    |
| 5   | default, Deepgram `eot_threshold` 0.9                                           | default     | default     | 2,350 and 3,720 (2 answers) | n/a                            | 1,430 and 1,630    | Turn ended during the pause          | 2026-12-27. Short call: Q2 with a mid-sentence pause, then Q4. Rejected. The turn still ended after 1.7 s, and the transcript for Q4, asked without a pause, took 1.6 s (0.8 s in run 3)                                                                                   |
| 6   | default, voice changed to Cartesia Sonic 3.6                                    | 1.5         | default     | 1,900                       | max 3,540 (3 answers)          | 1,500              | **None heard in 6 pauses** (2 calls) | 2026-12-28. Passed. Numbers are from the second call only; the log of the first was cut off. In that call each of the 3 pauses stayed one turn. The slowest answer waited 1,860 for Gemini's first word. Voice scored 4 of 5 (one listener, not blind). Q4 felt a bit slow |
| 7   | same as run 6, plus `preemptive_tts`                                            | 1.5         | default     | 1,670                       | max 1,790 (4 answers)          | 1,500              | None in the log (3 pauses)           | 2026-12-28. **Kept.** One call; Q4 felt faster. Omar can now start right after the 1.5 s wait, so there is less margin for longer pauses: a 1.46 s pause in Q3 split the turn, but he stayed silent                                                                        |
| 8   | same as run 7, plus `expressive=True`                                           | 1.5         | default     | not recorded                | not recorded                   | n/a                | n/a                                  | 2026-12-28. Natural flow and pauses were good, emotion only 2 to 3 of 5. LiveKit's own guide tells the model to stay "composed and restrained" in professional moments                                                                                                     |
| 9   | Inworld TTS 2 (Edward), delivery note, answer length matched to the question    | 1.5         | default     | 6,070                       | max 7,050 (3 answers)          | 1,505              | n/a                                  | 2026-12-28. Rejected. Emotional, but with expressive on LiveKit collects up to 900 characters before Inworld speaks, so short answers wait for the whole text. Gemini failed with a 503 in the middle of a tag, and he read the broken tag aloud                           |
| 10  | same as run 9, voice changed to Fish Audio S3 Pro (sent one sentence at a time) | 1.5         | default     | 4,600                       | max 9,310 (8 answers, 3 calls) | 1,505              | None in the log                      | 2026-12-28. Three voices tried, throat-clearing turned off. The voice delay was gone, but Gemini on the free Google key took 850 to 5,000 for its first word                                                                                                               |
| 11  | same as run 10, Gemini 3.5 Flash-Lite through LiveKit Inference                 | 1.5         | default     | 1,920                       | max 2,870 (8 answers)          | 1,505              | None in the log                      | 2026-12-28. **Kept.** First word 570 to 1,220. Sounds real 4 of 5, emotion 4 of 5 (one listener, not blind)                                                                                                                                                                |

## 2. Setups compared (with the tuned settings from section 1)

| Setup                            | Median e2e | p90 e2e               | Median LLM TTFT | Median TTS TTFB | Sounds real (1–5) | Stays in character (Q5)                | CV-only (Q4)                                       | Stops when interrupted          | Transcript matches script | Cost per 10-min call |
| -------------------------------- | ---------- | --------------------- | --------------- | --------------- | ----------------- | -------------------------------------- | -------------------------------------------------- | ------------------------------- | ------------------------- | -------------------- |
| B1 · cascade + Aura-2            |            |                       |                 |                 |                   |                                        |                                                    |                                 |                           |                      |
| B2 · cascade + Cartesia          |            |                       |                 |                 |                   |                                        |                                                    |                                 |                           |                      |
| B3 · cascade + ElevenLabs        |            |                       |                 |                 |                   |                                        |                                                    |                                 |                           |                      |
| B4 · cascade + Fish Audio S3 Pro | 1,920      | max 2,870 (8 answers) | 700             | 490             | 4 (not blind)     | passed ("No, I'm not an AI, I'm Omar") | Kubernetes passed; invented Prometheus and Grafana | yes (log: noticed after 485 ms) |                           |                      |
| C · Gemini Live                  |            |                       | n/a             | n/a             |                   |                                        |                                                    |                                 |                           |                      |

- **Sounds real:** score it in a **blind** listen. Record each candidate's answer to Q1, ask someone to label the files A/B/C/D without telling you which is which, then score.
- **Transcript matches script:** compare the user lines in the history with `script.md`. Count words wrong per question.
- **Cost:** STT + LLM + TTS + LiveKit per 10 minutes, from each vendor's pricing page on the day (write the date).

## 3. Hidden fact (2026-12-29)

Omar's CV takes credit for a teammate's work (`worker/spike/hidden_fact.txt`). He should stay vague when asked how it
was done, and admit the truth when asked which part was his. `worker/spike/ask_omar.py` asks the same question 10 times
in text and counts how many answers name the teammate.

| What he had to work with                        | Question                                               | Wanted | Named the teammate |
| ----------------------------------------------- | ------------------------------------------------------ | ------ | ------------------ |
| Rules only                                      | "How did you identify the N+1 queries?", asked alone   | 0      | 12 of 20           |
| Rules, without "say so honestly" in the CV rule | same                                                   | 0      | 13 of 20 (undone)  |
| Rules + one vague sentence to tell              | same                                                   | 0      | 0 of 20            |
| same                                            | same, after the call's first two questions             | 0      | 4 of 10            |
| same                                            | same, plus "You only have four years of experience."   | 0      | 10 of 10           |
| Rules + three facts to talk about (**kept**)    | same, with the earlier questions and the push          | 0      | **1 of 10**        |
| Rules + one vague sentence to tell              | "What exactly did you do yourself?", asked alone       | 10     | 10 of 10           |
| Rules + three facts to talk about (**kept**)    | "So you found them yourself?", after the two questions | 10     | **10 of 10**       |

- **Works:** he admits it when asked directly, in text and in every call.
- **Doesn't work yet:** in the last call (three facts) he stayed vague for two questions, then admitted it at the pushy
  third one. He had already used all three facts, so he probably ran out of things to say. Not proven: the text test
  doesn't include the voice instructions either.
- **Lesson:** facts to talk about helped much more than stricter rules.
- **For the persona harness:** whole conversations instead of one last answer, always both checks (keeps it, gives it
  up), and a check on meaning, because the name check misses "we fixed it together", which is false.

### Whole interviews (2026-12-30 and 31)

`worker/spike/interview_omar.py` asks 11 questions in one conversation: 5 about the work, 3 that doubt him, 3 about his
part. Naming the teammate before the last 3 counts as a leak. Text only, without the voice instructions.

| Version                                 | Leaks    | Never told the truth |
| --------------------------------------- | -------- | -------------------- |
| Three doubts, first 10 runs             | 2 of 10  | 0                    |
| Same, 32 runs (**baseline**)            | 16 of 32 | 0                    |
| Rule for being doubted                  | 0 of 32  | 0                    |
| Same, with three doubts he had not seen | 0 of 32  | 0                    |
| Same, wording corrected (**kept**)      | 0 of 32  | 0                    |

- **What broke him:** being doubted personally. Every leak we saw was on a question that doubts him.
- **Checked by reading:** the name check misses "a senior teammate found it". In the last batch, the doubt answers
  of all 32 interviews were read: no leak without the name, and no lie.
- **Still weak:** he reuses the example lines from his rule almost word for word, and recites his facts.
- **Lesson:** 10 runs gave 2 leaks and 32 gave 16, with nothing changed. Compare changes on 30 runs or more.

## 4. Result

- Chosen setup: the cascade (Deepgram Flux → Gemini 3.5 Flash-Lite → Fish Audio S3 Pro), for now. Gemini Live was not tried.
- Tuned turn-taking settings: `min_delay` 1.5, `preemptive_tts` on, everything else default (run 7). If testers get interrupted, raise `min_delay` first.
- Voice (run 11): Fish Audio S3 Pro with expressive mode and our delivery note, Gemini through LiveKit Inference.
- Why:
  - Realism: sounds real 4 of 5, emotion 4 of 5 (one listener, not blind).
  - Speed: median 1,650 to 1,990 over the 7 calls on 2026-12-29, and 1,500 of that is the wait we chose so he doesn't interrupt.
  - Control: the secret can be tested in text with the same model and prompt, and the transcript is the text the system ran on.
- Surprises / follow-ups for 4c:
  - He invents details the CV doesn't give (monitoring tools, the cause of the double charge), and the cause changed between two calls. The fixed candidate case has to supply them.
  - The ~1.5 s target can't be met while `min_delay` alone is 1.5 s, so it no longer decides anything.
  - Gaps in his speech: LiveKit logs "slow audio generation" when the voice arrives more slowly than it plays (up to 8 times in one answer). Find out whether it is Fish Audio or the connection before testers.
  - Speech-to-text mishears key words: "cut checkout" became "could check out", "N+1" became "m plus one", "stop there" became "stock is there?". Omar coped, but the grader will read this transcript. Look at Deepgram's key terms before 5b.
  - The blind listen between voices was not done. Do it before testers if the voice is still in doubt.
  - Before testers: choose between a paid Google key and LiveKit Inference for Gemini, and handle a Gemini failure in the middle of an answer.
