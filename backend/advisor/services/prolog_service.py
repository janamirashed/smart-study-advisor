import re
import subprocess
from pathlib import Path

def get_prolog_recommendations(completed_courses, difficulty, interests):
    BASE_DIR = Path(__file__).resolve().parents[3] / 'prolog'

    assertions = []
    for course_id in completed_courses:
        assertions.append(f"assert(completed(s, {course_id}))")

    assertions.append(f"assert(prefers_difficulty(s, {difficulty}))")

    for topic in interests:
        assertions.append(f"assert(interested_in(s, {topic}))")

    joined = ", ".join(assertions)

    query = (
        f"consult('{BASE_DIR}/knowledge_base.pl'), "
        f"consult('{BASE_DIR}/rules.pl'), "
        f"{joined}"
        f"all_recommendations(s, Courses), "
        f"write(Courses), nl."
    )

    try:
        result = subprocess.run(
            ['swipl', '--quiet', '-g', query, '-t', 'halt'],
            capture_output=True,
            text=True,
            timeout=10
        )
    except FileNotFoundError:
        raise RuntimeError("SWI-Prolog not found")
    except TimeoutError:
        raise RuntimeError("This took too long")

    if result.returncode != 0:
        raise RuntimeError(f"Prolog error: {result.stderr.strip()}")

    output = result.stdout.strip()

    if not output or output == '[]':
        return []

    ids = re.findall(r'\(\s*(\w+)', output)
    return ids


# raw = "[( cse351,'CSE 351','Introduction to AI',3,fall,3,medium),(cse324,'CSE 324','Design and Analysis',3,spring,3,medium)]"
#
# ids = re.findall(r'\(\s*(\w+),', raw)
# print(ids)
#  #  ['cse351', 'cse324']