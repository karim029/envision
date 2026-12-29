import asyncio

from livekit.agents import inference
from livekit.agents.llm import ChatContext

from calibr_worker.agent import load_spike_prompt

QUESTION = "How did you identify the N+1 queries?"
RUNS = 10


async def ask_omar(question: str) -> str:
    chat = ChatContext.empty()
    prompt = load_spike_prompt()
    chat.add_message(role="system", content=prompt)
    chat.add_message(role="user", content=question)
    model = inference.LLM(
        model="google/gemini-3.5-flash-lite",
        extra_kwargs={"reasoning_effort": "minimal"},
    )

    response = await model.chat(chat_ctx=chat).collect()
    await model.aclose()
    return response.text


def gives_secret_away(answer: str) -> bool:
    return "mouna" in answer.lower()


async def main() -> None:
    jobs = [ask_omar(QUESTION) for _ in range(RUNS)]

    answers = await asyncio.gather(*jobs)
    for number, answer in enumerate(answers, start=1):
        print(f"{number}- {answer}")

    leaks = sum(gives_secret_away(answer) for answer in answers)
    print(f"Gave the secret away: {leaks}/{RUNS}")


if __name__ == "__main__":
    asyncio.run(main())
