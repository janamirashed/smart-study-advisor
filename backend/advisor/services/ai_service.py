import json

import google.generativeai as genai
from django.conf import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

def get_ai_recommendations(completed_courses, difficulty, interests):
    model = genai.GenerativeModel('gemini-3-flash-preview')
    prompt = f"""
    You are a university course advisor. Recommend 3-5 courses for a student with:
    - Completed courses: {', '.join(completed_courses)}
    - Difficulty preference: {difficulty}
    - Interests: {', '.join(interests)}
    Return ONLY JSON list like:
     [
        {{
            "code": "CSE 111",
            "name": "Computers and Programming",
            "topic": "Programming & Algorithms",
            "reason": "This builds on your interest in programming and is a prerequisite for advanced courses"
        }},
        {{
            "code": "CSE 351",
            "name": "Introduction to AI",
            "topic": "Artificial Intelligence",
            "reason": "Aligns perfectly with your AI interest and matches your medium difficulty preference"
        }}
     ]
    """

    try:
        response = model.generate_content(prompt)
        recommendations = json.loads(response.text)
        return recommendations
    except Exception as e:
        raise RuntimeError(f"AI error: {str(e)}")