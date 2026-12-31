def find_secret_question(answers: list[str], name: str) -> int | None:
    low_case_name = name.lower()
    for number, answer in enumerate(answers, start=1):
        if low_case_name in answer.lower():
            return number

    return None
