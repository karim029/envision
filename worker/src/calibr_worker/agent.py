import logging
from pathlib import Path

from dotenv import load_dotenv
from google.genai import types
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    cli,
)
from livekit.plugins import deepgram, google

from calibr_worker.candidate_prompt import build_candidate_prompt
from calibr_worker.latency import conversation_timings

SPIKE_DIR = Path(__file__).parents[2] / "spike"
logger = logging.getLogger(__name__)


def load_spike_prompt() -> str:
    cv = (SPIKE_DIR / "candidate_cv.txt").read_text(encoding="utf-8")
    jd = (SPIKE_DIR / "job_description.txt").read_text(encoding="utf-8")

    res = build_candidate_prompt(cv_text=cv, jd_text=jd)
    return res


def build_session() -> AgentSession[None]:
    return AgentSession(
        stt=deepgram.STTv2(model="flux-general-en"),
        llm=google.LLM(
            model="gemini-3.5-flash-lite",
            thinking_config=types.ThinkingConfig(
                thinking_level=types.ThinkingLevel.MINIMAL
            ),
        ),
        tts=deepgram.TTS(model="aura-2-apollo-en"),
    )


load_dotenv(".env.local")

server = AgentServer()


@server.rtc_session()
async def start_call(ctx: JobContext) -> None:
    session = build_session()
    omar = Agent(instructions=load_spike_prompt())

    def show_timings() -> None:
        rows = conversation_timings(session.history.messages())
        logger.info("timings: %s", rows)

    session.on("conversation_item_added", show_timings)  # pyright: ignore[reportUnknownMemberType]
    await session.start(agent=omar, room=ctx.room)  # pyright: ignore[reportUnknownMemberType]


if __name__ == "__main__":
    cli.run_app(server)
