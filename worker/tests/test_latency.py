from livekit.agents.llm import ChatMessage

from calibr_worker.latency import AnswerTimings, conversation_timings


def test_pairs_each_answer_with_the_question_before_it() -> None:
    question = ChatMessage(
        role="user", content=[" a question"], metrics={"end_of_turn_delay": 0.42}
    )
    answer = ChatMessage(
        role="assistant",
        content=["an answer"],
        metrics={"e2e_latency": 1.05, "llm_node_ttft": 0.38, "tts_node_ttfb": 0.21},
    )
    rows = conversation_timings([question, answer])
    assert rows == [
        AnswerTimings(
            total_wait=1.05,
            end_of_turn_wait=0.42,
            first_word_wait=0.38,
            first_sound_wait=0.21,
        )
    ]


def test_candidate_speaks_first() -> None:
    answer = ChatMessage(
        role="assistant",
        content=["an answer"],
        metrics={"e2e_latency": 1.05, "llm_node_ttft": 0.38, "tts_node_ttfb": 0.21},
    )
    rows = conversation_timings([answer])
    assert rows[0].end_of_turn_wait is None


def test_candidate_speaks_twice() -> None:
    question = ChatMessage(
        role="user", content=[" a question"], metrics={"end_of_turn_delay": 0.42}
    )
    answer = ChatMessage(
        role="assistant",
        content=["an answer"],
        metrics={"e2e_latency": 1.05, "llm_node_ttft": 0.38, "tts_node_ttfb": 0.21},
    )
    answer_2 = ChatMessage(
        role="assistant",
        content=["an answer"],
        metrics={"e2e_latency": 1.05, "llm_node_ttft": 0.38, "tts_node_ttfb": 0.21},
    )
    rows = conversation_timings([question, answer, answer_2])
    assert rows[0].end_of_turn_wait == 0.42
    assert rows[1].end_of_turn_wait is None
