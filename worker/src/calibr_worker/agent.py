import logging
from pathlib import Path

from dotenv import load_dotenv
from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli, inference
from livekit.plugins import deepgram

from calibr_worker.candidate_prompt import CANDIDATE_DELIVERY, build_candidate_prompt
from calibr_worker.latency import conversation_timings

SPIKE_DIR = Path(__file__).parents[2] / "spike"
logger = logging.getLogger(__name__)


def load_spike_prompt() -> str:
    cv = (SPIKE_DIR / "candidate_cv.txt").read_text(encoding="utf-8")
    jd = (SPIKE_DIR / "job_description.txt").read_text(encoding="utf-8")
    hidden_fact = (SPIKE_DIR / "hidden_fact.txt").read_text(encoding="utf-8")

    res = build_candidate_prompt(cv_text=cv, jd_text=jd, hidden_fact=hidden_fact)
    return res


def build_llm() -> inference.LLM:
    """Omar's language model. The spike scripts use it too, so they always test
    the same model as the live call."""
    return inference.LLM(
        model="google/gemini-3.5-flash-lite",
        extra_kwargs={"reasoning_effort": "minimal"},
    )


def build_session() -> AgentSession[None]:
    return AgentSession(
        stt=deepgram.STTv2(model="flux-general-en"),
        llm=build_llm(),
        tts=inference.TTS(
            model="fishaudio/s3-pro",
            voice="07b24b514d844d589e8fd3d68ca15bd4",
            language="en",
        ),
        turn_handling={
            "endpointing": {"min_delay": 1.5},
            "preemptive_generation": {"preemptive_tts": True},
        },
        expressive={
            "tts_instructions_append": CANDIDATE_DELIVERY,
            "speech_steering": {"nonverbal_sounds": {"reflex_sounds": False}},
        },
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
