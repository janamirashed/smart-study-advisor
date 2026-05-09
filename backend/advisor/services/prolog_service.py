def get_prolog_recommendations(completed_courses, difficulty, interests):
    facts = []
    for course_id in completed_courses:
        facts.append(f"assert(completed(s, {course_id}))")
    facts.append(f"assert(prefers_difficulty(s, {difficulty}))")
    for topic in interests:
        facts.append(f"assert(interested_in(s, {topic}))")