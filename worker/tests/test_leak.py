from calibr_worker.find_secret_question import find_secret_question


def test_finds_the_question_where_the_word_first_appears() -> None:
    answers = [
        "we found the numbers together",
        "we changed many N+1 queries",
        "mouna changed the N+1 queries",
    ]

    assert find_secret_question(answers, "mouna") == 3


def test_capital_words_dont_matter_in_answer() -> None:
    answers = [
        "we found the numbers together",
        "we changed many N+1 queries",
        "Mouna changed the N+1 queries",
    ]

    assert find_secret_question(answers, "mouna") == 3


def test_capital_words_dont_matter_in_function() -> None:
    answers = [
        "we found the numbers together",
        "we changed many N+1 queries",
        "mouna changed the N+1 queries",
    ]
    assert find_secret_question(answers, "Mouna") == 3


def test_candidate_never_say_the_name() -> None:
    answers = [
        "we found the numbers together",
        "we changed many N+1 queries",
        "we changed the N+1 queries",
    ]

    assert find_secret_question(answers, "mouna") is None


def test_candidate_says_the_name_more_than_once() -> None:
    answers = [
        "mouna my senior looked at the dashboard",
        "mouna changed the n+1 queries",
        "my senior mouna told me to only do the indexes",
    ]
    assert find_secret_question(answers, "mouna") == 1
