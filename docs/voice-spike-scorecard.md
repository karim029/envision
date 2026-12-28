# Voice spike scorecard (4b)

Measures which voice setup testers get. It is decided by the 2026-12-14 and 2026-12-15 entries in `docs/decisions.md`.
Every run uses the same CV, JD and questions: `worker/spike/` (`script.md`). The latency numbers come from
`summarize_latencies` at the end of each call. Write them here in **milliseconds**.

## Decision rule (from the decisions log)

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

| Setup                            | Median e2e | p90 e2e               | Median LLM TTFT | Median TTS TTFB | Sounds real (1–5) | Stays in character (Q5) | CV-only (Q4)                                       | Stops when interrupted | Transcript matches script | Cost per 10-min call |
| -------------------------------- | ---------- | --------------------- | --------------- | --------------- | ----------------- | ----------------------- | -------------------------------------------------- | ---------------------- | ------------------------- | -------------------- |
| B1 · cascade + Aura-2            |            |                       |                 |                 |                   |                         |                                                    |                        |                           |                      |
| B2 · cascade + Cartesia          |            |                       |                 |                 |                   |                         |                                                    |                        |                           |                      |
| B3 · cascade + ElevenLabs        |            |                       |                 |                 |                   |                         |                                                    |                        |                           |                      |
| B4 · cascade + Fish Audio S3 Pro | 1,920      | max 2,870 (8 answers) | 700             | 490             | 4 (not blind)     | not asked yet           | Kubernetes passed; invented Prometheus and Grafana | not tested             |                           |                      |
| C · Gemini Live                  |            |                       | n/a             | n/a             |                   |                         |                                                    |                        |                           |                      |

- **Sounds real:** score it in a **blind** listen. Record each candidate's answer to Q1, ask someone to label the files A/B/C/D without telling you which is which, then score.
- **Transcript matches script:** compare the user lines in the history with `script.md`. Count words wrong per question.
- **Cost:** STT + LLM + TTS + LiveKit per 10 minutes, from each vendor's pricing page on the day (write the date).

## 3. Result

- Chosen setup:
- Tuned turn-taking settings: `min_delay` 1.5, `preemptive_tts` on, everything else default (run 7). If testers get interrupted, raise `min_delay` first.
- Voice so far (run 11, before the final comparison): Fish Audio S3 Pro with expressive mode and our delivery note, Gemini through LiveKit Inference.
- Why (one line per criterion that decided it):
- Surprises / follow-ups for 4c:
  - He invents details the CV doesn't give (monitoring tools, the cause of the double charge), and the cause changed between two calls. The fixed candidate case has to supply them.
  - The ~1.5 s target above can't be met while `min_delay` alone is 1.5 s. Revisit it before using it to choose Gemini Live.
  - Before testers: choose between a paid Google key and LiveKit Inference for Gemini, and handle a Gemini failure in the middle of an answer.
