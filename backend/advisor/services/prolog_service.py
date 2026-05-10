def get_prolog_recommendations(completed_courses, difficulty, interests):
    assertions = []
    for course_id in completed_courses:
        assertions.append(f"assert(completed(s, {course_id}))")
    assertions.append(f"assert(prefers_difficulty(s, {difficulty}))")
    for topic in interests:
        assertions.append(f"assert(interested_in(s, {topic}))")