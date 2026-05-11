import re
import subprocess
from pathlib import Path

from django.conf import settings


def get_prolog_recommendations(completed_courses, difficulty, interests, rule):
    KNOWLEDGE_BASE_DIR = (Path(__file__).resolve().parents[3] / 'prolog' / 'knowledge_base.pl').as_posix()
    RULES_DIR = (Path(__file__).resolve().parents[3] / 'prolog' / 'rules.pl').as_posix()
    SWIPL_PATH = settings.SWIPL_PATH

    assertions = []
    for course_id in completed_courses:
        assertions.append(f"assert(completed(s, {course_id}))")

    assertions.append(f"assert(prefers_difficulty(s, {difficulty}))")

    for topic in interests:
        assertions.append(f"assert(interested_in(s, {topic}))")

    joined = ", ".join(assertions)

    query = (
        f"consult('{KNOWLEDGE_BASE_DIR}'), "
        f"consult('{RULES_DIR}'), "
        f"{joined}, "
        f"{rule}(s, Courses), "
        f"write(Courses), nl."
    )

    try:
        result = subprocess.run(
            [SWIPL_PATH, '--quiet', '-g', query, '-t', 'halt'],
            capture_output=True,
            text=True,
            timeout=10
        )
    except FileNotFoundError:
        raise RuntimeError("SWI-Prolog not found")
    except subprocess.TimeoutExpired:
        raise RuntimeError("This took too long")

    if result.returncode != 0:
        raise RuntimeError(f"Prolog error: {result.stderr.strip()}")

    output = result.stdout.strip()

    if not output or output == '[]':
        return []

    raw = output[1:-1]
    ids = [id.strip() for id in raw.split(',') if id.strip()]
    return ids


# raw = "[( cse351,'CSE 351','Introduction to AI',3,fall,3,medium),(cse324,'CSE 324','Design and Analysis',3,spring,3,medium)]"
#
# ids = re.findall(r'\(\s*(\w+),', raw)
# print(ids)
#  #  ['cse351', 'cse324']