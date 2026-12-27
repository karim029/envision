from pathlib import Path

from calibr_worker.candidate_prompt import build_candidate_prompt

SPIKE_DIR = Path(__file__).parents[2] / "spike"


def load_spike_prompt() -> str:
    cv = (SPIKE_DIR / "candidate_cv.txt").read_text(encoding="utf-8")
    jd = (SPIKE_DIR / "job_description.txt").read_text(encoding="utf-8")

    res = build_candidate_prompt(cv_text=cv, jd_text=jd)
    return res
