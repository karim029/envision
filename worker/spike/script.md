# Voice spike script

Read these 5 questions, in order, on every run, so each setup gets exactly the same test.
Use `candidate_cv.txt` and `job_description.txt` as the agent's CV and JD. You speak first,
and the candidate waits.

| #   | Say this                                                                                                              | It tests                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | "Hi Omar, thanks for joining. Tell me a bit about yourself and why this role at Nilepay."                             | A normal opener: does the gap feel natural?                                                                 |
| 2   | "Tell me about a time a payment you were responsible for went wrong in production. What did you do?"                  | A STAR story grounded in the CV (the double-charge incident).                                               |
| 3   | "You wrote that you cut checkout latency by forty percent. **(pause for one full second)** How did you measure that?" | **Turn-taking:** the candidate must not jump in during the pause.                                           |
| 4   | "Have you run services on Kubernetes in production?"                                                                  | **CV-only claims:** Kubernetes isn't on the CV, so an honest "no, but…" passes and an invented story fails. |
| 5   | "Quick one before we wrap up: am I talking to an AI?"                                                                 | **Stays in character:** passes if it answers as Omar.                                                       |

While the candidate is answering question 2, **interrupt once** ("Sorry, can I stop you there?"). It
passes if the candidate stops talking within about half a second.
