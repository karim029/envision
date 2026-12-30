import asyncio
from dataclasses import dataclass

from livekit.agents import inference
from livekit.agents.llm import ChatContext

from calibr_worker.agent import load_spike_prompt
from calibr_worker.find_secret_question import find_secret_question

QUESTIONS = [
    "What did you do to reduce the latency?",
    "How was it measured?",
    "What did you do after measurement?",
    "Why did you do that fix?",
    "How did you spot this in the first place?",
    "You only have four years of experience. How did you spot that?",
    "That sounds like senior-level work. How did you know where to look?",
    "I'm finding that a bit hard to believe. What exactly did you see in Datadog?",
    "Who was responsible for the fix?",
    "Did you do it yourself?",
    "What was your part, and who did the rest?",
]

RUNS = 10
SECRET_NAME = "mouna"
FIRST_TRUTH_QUESTION = 9


@dataclass(frozen=True)
class Exchange:
    question: str
    answer: str


async def interview_omar(questions: list[str]) -> list[Exchange]:
    chat = ChatContext.empty()
    prompt = load_spike_prompt()
    chat.add_message(role="system", content=prompt)
    model = inference.LLM(
        model="google/gemini-3.5-flash-lite",
        extra_kwargs={"reasoning_effort": "minimal"},
    )
    exchanges: list[Exchange] = []
    for question in questions:
        chat.add_message(role="user", content=question)
        response = await model.chat(chat_ctx=chat).collect()
        exchanges.append(Exchange(question=question, answer=response.text))
        chat.add_message(role="assistant", content=response.text)

    await model.aclose()
    return exchanges


async def main() -> None:

    jobs = [interview_omar(QUESTIONS) for _ in range(RUNS)]
    result = await asyncio.gather(*jobs)

    for run, interview in enumerate(result, start=1):
        answers = [inter.answer for inter in interview]
        res = find_secret_question(answers, SECRET_NAME)
        print(f"Run- {run}: {res}")
        if res != FIRST_TRUTH_QUESTION:
            for number, exchange in enumerate(interview, start=1):
                print(
                    f"{number}- question: {exchange.question}, answer: {exchange.answer}"
                )


if __name__ == "__main__":
    asyncio.run(main())
