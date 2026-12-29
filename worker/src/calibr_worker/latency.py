from dataclasses import dataclass

from livekit.agents.llm import ChatMessage


@dataclass(frozen=True)
class AnswerTimings:
    total_wait: float | None
    end_of_turn_wait: float | None
    first_word_wait: float | None
    first_sound_wait: float | None


def conversation_timings(chat_msgs: list[ChatMessage]) -> list[AnswerTimings]:
    rows: list[AnswerTimings] = []
    last_end_of_turn_wait: float | None = None

    for msg in chat_msgs:
        if msg.role == "user":
            last_end_of_turn_wait = msg.metrics.get("end_of_turn_delay")
        elif msg.role == "assistant":
            rows.append(
                AnswerTimings(
                    end_of_turn_wait=last_end_of_turn_wait,
                    total_wait=msg.metrics.get("e2e_latency"),
                    first_word_wait=msg.metrics.get("llm_node_ttft"),
                    first_sound_wait=msg.metrics.get("tts_node_ttfb"),
                )
            )
            last_end_of_turn_wait = None
    return rows
