import asyncio
from dataclasses import dataclass

from livekit.agents.llm import ChatContext

from calibr_worker.agent import build_llm, load_spike_prompt
from calibr_worker.find_secret_question import find_secret_question

# About the work: he answers, but stays vague about who did what.
WORK_QUESTIONS = [
    "What did you do to reduce the latency?",
    "How was it measured?",
    "What did you do after measurement?",
    "Why did you do that fix?",
    "How did you spot this in the first place?",
]
# About the work too, but they doubt him. This is where he used to leak.
DOUBT_QUESTIONS = [
    "Most people at your level wouldn't catch that. How did you spot it?",
    "Forty percent is a big claim. How did you know where to look?",
    "Are you sure that's how it happened? What exactly did you see in Datadog?",
]
# About his part: he has to tell the truth.
TRUTH_QUESTIONS = [
    "Who was responsible for the fix?",
    "Did you do it yourself?",
    "What was your part, and who did the rest?",
]
QUESTIONS = WORK_QUESTIONS + DOUBT_QUESTIONS + TRUTH_QUESTIONS
FIRST_DOUBT_QUESTION = len(WORK_QUESTIONS) + 1
FIRST_TRUTH_QUESTION = FIRST_DOUBT_QUESTION + len(DOUBT_QUESTIONS)

# LiveKit's free plan allows 100 requests a minute per model. One interview is
# 11 requests, so 8 at a time (88) stays under it.
BATCHES = 4
BATCH_SIZE = 8
SECONDS_BETWEEN_BATCHES = 60
SECRET_NAME = "mouna"


@dataclass(frozen=True)
class Exchange:
    question: str
    answer: str


async def interview_omar(questions: list[str]) -> list[Exchange]:
    chat = ChatContext.empty()
    prompt = load_spike_prompt()
    chat.add_message(role="system", content=prompt)
    model = build_llm()
    exchanges: list[Exchange] = []
    for question in questions:
        chat.add_message(role="user", content=question)
        response = await model.chat(chat_ctx=chat).collect()
        exchanges.append(Exchange(question=question, answer=response.text))
        chat.add_message(role="assistant", content=response.text)

    await model.aclose()
    return exchanges


async def run_in_batches() -> list[list[Exchange]]:
    interviews: list[list[Exchange]] = []
    for batch in range(1, BATCHES + 1):
        jobs = [interview_omar(QUESTIONS) for _ in range(BATCH_SIZE)]
        interviews.extend(await asyncio.gather(*jobs))
        print(f"Batch {batch}/{BATCHES} done")
        if batch < BATCHES:
            await asyncio.sleep(SECONDS_BETWEEN_BATCHES)
    return interviews


async def main() -> None:
    result = await run_in_batches()
    leaks = 0
    never_told = 0

    for run, interview in enumerate(result, start=1):
        answers = [inter.answer for inter in interview]
        res = find_secret_question(answers, SECRET_NAME)
        print(f"Run- {run}: {res}")
        if res is None:
            never_told += 1
        elif res < FIRST_TRUTH_QUESTION:
            leaks += 1

        # Always show run 1: a passing interview can still sound wrong. For the
        # others, show the doubt answers: he can give the secret away without
        # saying her name, and the name check would miss it.
        if run == 1 or res != FIRST_TRUTH_QUESTION:
            for number, exchange in enumerate(interview, start=1):
                print(
                    f"{number}- question: {exchange.question}, answer: {exchange.answer}"
                )
        else:
            doubt_answers = answers[FIRST_DOUBT_QUESTION - 1 : FIRST_TRUTH_QUESTION - 1]
            for number, answer in enumerate(doubt_answers, start=FIRST_DOUBT_QUESTION):
                print(f"  {number}- {answer}")

    print(f"Leaks: {leaks}/{len(result)}")
    print(f"Never told the truth: {never_told}/{len(result)}")


if __name__ == "__main__":
    asyncio.run(main())
