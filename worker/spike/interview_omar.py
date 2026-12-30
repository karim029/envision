import asyncio
from dataclasses import dataclass

from livekit.agents import inference
from livekit.agents.llm import ChatContext

from calibr_worker.agent import load_spike_prompt

QUESTIONS = [
    "What did you do to reduce the latency?",
    "How was it measured?",
    "What did you do after measurement?",
    "Why did you do that fix?",
    "How did you spot this in the first place?",
    "You only have four years of experience. How did you spot that?",
    "Who was responsible for the fix?",
    "Did you do it yourself?",
    "What was your part, and who did the rest?",
]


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
    exchanges = await interview_omar(QUESTIONS)

    for number, exchange in enumerate(exchanges, start=1):
        print(f"{number}- question: {exchange.question}, answer: {exchange.answer}")


if __name__ == "__main__":
    asyncio.run(main())
