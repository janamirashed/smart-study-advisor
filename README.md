# Smart Advisor — Course Recommendation System

> Django REST + SWI-Prolog + Gemini AI + React Native (Expo)

A hybrid AI course advisory system that combines **logic programming** (SWI-Prolog) and **generative AI** (Gemini API) to recommend university courses based on a student's completed courses, difficulty preference, and topic interests.

---

## Demo

https://github.com/janamirashed/smart-study-advisor/releases/download/v1.0/smart-study-advisor.mp4

> *Full end-to-end walkthrough on a physical Android device — Prolog Logic mode and Gemini AI mode side by side.*

---

## Architecture

The system is composed of three distinct layers: a React Native mobile front-end, a Django REST API back-end, and two AI/logic engines (SWI-Prolog and the Gemini API). The table below summarises where each paradigm is used and why it fits the problem it solves.

| Paradigm | Where it is used | Why it fits |
| :---- | :---- | :---- |
| Logic | `prolog/rules.pl` — `recommend/2`, `all_recommendations/2`, `topic_recommendations/2`, `can_unlock/2` | The logic layer handles course eligibility as a rule-based problem. Prolog checks course requirements using logical reasoning, which produces clear and predictable recommendations. |
| OOP | `backend/advisor/models.py` — `Course`, `Topic` | `Course` and `Topic` are represented as classes that inherit from Django's `models.Model`, allowing them to map real-world entities with attributes and relationships. |
| Functional | `backend/advisor/serializers.py` — `CourseSerializer`, `StudentInputSerializer` | Pure data transformation with no side effects — JSON goes in, validated Python objects come out, or model instances go in, JSON comes out. The same input always produces the same output. |
| Imperative | `backend/advisor/views.py` — `recommend_prolog()`, `recommend_ai()` | Request handling is inherently sequential: validate → call service → check result → return response. Each step depends on the previous one completing successfully. |

---

## Prolog Logic Layer

The knowledge base (`knowledge_base.pl`) encodes courses across four years and electives, with prerequisite relationships and topic tags. Four rules in `rules.pl` drive the recommendation pipeline:

- **`recommend/2`** — full match: prerequisites satisfied + correct difficulty + matching topic interest.
- **`topic_recommendations/2`** — relaxed match: prerequisites + interest (ignores difficulty).
- **`can_unlock/2`** — minimal match: only prerequisite check, used as final fallback.
- **`all_recommendations/2`** — aggregates `recommend/2` results via `findall/3`.

The Django view (`views.py`) tries these three rules in sequence, returning the first non-empty result set. This graceful degradation ensures the student always receives at least some guidance even with an unusual preference profile.

---

## Gemini AI Layer

The AI service (`ai_service.py`) sends a structured prompt to the Gemini 3 Flash model via the `google-generativeai` SDK. The prompt includes the student's completed courses, difficulty preference, and interests, and requests a JSON array of 3–5 course recommendations with a `reason` field for each. The response is parsed and normalised to the same shape used by the Prolog pipeline before serialisation to the client.

The AI mode works well in situations where the Prolog rules are too limited. For example, if a student has an unusual mix of interests or wants a difficulty level that is not yet available in their unlocked courses, the AI can still make useful recommendations by understanding course content more flexibly.

---

## Mobile Front-End

The React Native app provides two screens:

- **HomeScreen** — collects student name, completed courses (grouped by year in accordions), difficulty preference, interests, and advisor mode (Prolog or AI). Uses `useEffect` to fetch the live course list from the Django API on mount, so the UI stays in sync with the knowledge base.
- **ResultsScreen** — posts the preferences to the selected endpoint, animates the results in with staggered slide+fade transitions, and renders each recommendation in a colour-coded `RecommendationCard` component showing the course name, code, difficulty, reason/topic, and prerequisites.

Both screens share the same soft green/dusty-rose palette and respect the same response shape, so the user experience is consistent regardless of the advisor mode selected.

---

## Reflection

### Prolog — Strengths and Limitations

Prolog's style fits this problem naturally. When we write a rule like "prerequisites are met if all required courses are done," it reads almost like plain English — we're not explaining *how* to check it, just *what* the condition is. This maps directly onto how academic advising actually works.

It's also easy to trace *why* a course was recommended. We can follow the exact chain of rules that led to a decision, which matters in an advising system — a student should be able to ask "why did you recommend this?" and get a real answer.

**Where Prolog struggled:**

The system became brittle when too many conditions had to be true at the same time. The recommendation rule required four things to all hold together: prerequisites done, difficulty appropriate, topic matches interest, and course not already taken. If even one of those failed, Prolog returned nothing — no recommendation at all.

To work around this, we added a three-level fallback:
1. Try the full strict recommendation first
2. If that gives nothing, relax it to topic-only matching
3. If still nothing, just find any course the student could unlock next

This fallback chain overcomes the fact that strict logical conjunction is all-or-nothing — there is no built-in notion of "mostly matches" in Prolog.

---

### Gemini AI — Strengths and Limitations

The LLM approach inverts the trade-off: it is more flexible and can handle a wider variety of cases, but its recommendations are not guaranteed to always follow strict logical rules.

A student whose interest topics do not appear in the prompt may still receive relevant suggestions because the model reasons about course content rather than topic identifiers. Crucially, the model returns a `reason` field for each course, giving the student a natural-language explanation that Prolog cannot produce.

The downside is non-determinism and potential factual errors. The model may suggest a course that does not exist in the curriculum.

---

### Preferred Approach for a Real System

For a real AI course advisory system, the ideal architecture is a hybrid that uses each paradigm where it is strongest:

- **Prolog as the eligibility checker.** Before showing any recommendation, the system verifies that the student meets all prerequisites. Since this is a strict requirement, it should not rely on a probabilistic AI model.
- **The LLM for ranking and explaining recommendations.** After Prolog filters the eligible courses, the LLM ranks them based on the student's interests and career goals, then generates a short personalised explanation. This uses the LLM's strength in understanding and generating language while avoiding its weakness in handling strict rules and constraints.
- **A relational database as the main source of truth.** All structured facts (courses, prerequisites, credit hours) live in the DB, seeded from and validated against the Prolog knowledge base. The LLM never reads or writes the DB directly — it only receives a filtered and serialised set of data.

This layered design combines the best of each tool: Prolog guarantees that eligibility rules are always checked correctly, the LLM produces personalised and natural-sounding recommendations, and the database ensures that course data is never lost or corrupted. This approach mirrors how modern AI systems are built in industry — a pattern known as RAG (Retrieval-Augmented Generation), where an LLM is given pre-filtered, reliable information instead of being left to guess on its own.

In summary, neither Prolog nor the LLM alone is sufficient. Prolog excels at structured, verifiable reasoning but cannot handle ambiguity or produce friendly explanations. The LLM excels at natural language and generalisation but cannot be trusted to respect hard constraints without a formal check. The two paradigms are complementary, and a good advising system should use both.

---

## UI Snippets

The following screenshots demonstrate two end-to-end test cases run on a physical Android device. Each case shows the preference inputs on HomeScreen and the resulting recommendations on ResultsScreen.

---

### Test Case 1 — Year 2 Student, Prolog Logic Mode

**Student profile:** 17 courses completed (all of Year 1 and Year 2). Interests: AI & ML, Programming, Hardware. Difficulty preference: Medium. Advisor mode: Prolog Logic Engine.

**Expected behaviour:** The Prolog engine should match Year 3 courses where prerequisites are satisfied, difficulty is medium, and the topic matches one of the three interests.

| Fig A1 — 17 courses selected across Year 1 & 2 | Fig A2 — Interests (AI, Programming, Hardware) & Medium difficulty | Fig A3 — Prolog returns 5 exact-match courses |
|:---:|:---:|:---:|
| ![17 courses selected](assets/2.jpg) | ![Interests and difficulty](assets/5.jpg) | ![5 Prolog results](assets/1.jpg) |

**Result:** The Prolog engine returned 5 courses, all at medium difficulty and matching the student's interests, with correct prerequisites listed per card. This is a successful exact match via the `all_recommendations/2` rule — no fallback was needed.

---

### Test Case 2 — Year 1 Student (1 Course Done), Both Modes

**Student profile:** 1 course completed (Mathematics-1 only). Interest: AI & ML. Difficulty preference: Medium. The same profile is submitted to both the Prolog and Gemini AI endpoints to illustrate the difference between rule-based and generative recommendations.

#### Test Case 2a — Prolog Logic Mode (Relaxed Match Fallback)

With only one course completed there are no medium-difficulty AI courses whose prerequisites are fully satisfied. The engine falls through all three tiers and reaches `can_unlock/2`, returning every structurally eligible course regardless of difficulty or topic.

| Fig A4 — HomeScreen (1 course done) | Fig A5 — AI & ML interest, Medium difficulty selected | Fig A6 — Prolog returns 13 courses with the Relaxed Match banner; `can_unlock/2` fallback triggered |
|:---:|:---:|:---:|
| ![HomeScreen 1 course](assets/4.jpg) | ![AI interest medium](assets/5.jpg) | ![13 courses relaxed match](assets/6.jpg) |

**Result:** The Relaxed Match banner is correctly displayed. 13 courses are returned — all courses whose prerequisites are unlocked given only Math-1 is complete (e.g. the remaining Year 1 and Year 2 courses). This confirms the three-tier fallback behaves correctly: `all_recommendations` and `topic_recommendations` both return empty sets, so `can_unlock` provides the final answer.

---

#### Test Case 2b — Gemini AI Mode

| Fig A7 — HomeScreen with AI / Gemini mode selected | Fig A8 — Loading state ("Gemini is thinking...") | Fig A9 — Gemini returns 4 courses, each with a personalised natural-language reason |
|:---:|:---:|:---:|
| ![HomeScreen AI mode](assets/7.jpg) | ![Gemini thinking](assets/8.jpg) | ![4 Gemini results](assets/9.jpg) |

**Result:** Gemini returned 4 courses — Introduction to Computer Science (CSE 121), Linear Algebra (MATH 210), Fundamentals of Artificial Intelligence (CSE 330), and a fourth course — each accompanied by a natural-language justification. The recommendations are contextually sensible, but the course codes and names do not exist in the actual knowledge base, demonstrating the LLM's known limitation: without a prerequisite gate it can hallucinate plausible-sounding but non-existent entries. This confirms that the Gemini mode is best paired with a validation layer in production.

---

## Project Structure

```
.
├── backend/
│   ├── advisor/
│   │   ├── models.py               # Course, Topic Django models
│   │   ├── serializers.py          # DRF serializers
│   │   ├── views.py                # API endpoints + Prolog fallback logic
│   │   ├── urls.py
│   │   └── services/
│   │       ├── prolog_service.py   # SWI-Prolog subprocess bridge
│   │       └── ai_service.py       # Gemini API integration
│   │   └── management/commands/
│   │       └── seed_courses.py     # Seeds DB from knowledge_base.pl
│   └── smart_advisor/
│       └── settings.py
├── prolog/
│   ├── knowledge_base.pl           # Course facts + prerequisite graph + topic tags
│   ├── rules.pl                    # recommend/2, all_recommendations/2, fallback rules
│   └── queries.pl                  # Sample student queries for testing
├── mobile/
│   ├── App.js
│   └── src/
│       ├── screens/
│       │   ├── HomeScreen.js
│       │   └── ResultsScreen.js
│       ├── components/
│       │   └── RecommendationCard.js
│       └── services/
│           └── api.js
└── assets/                         # Screenshots and demo video
```

---

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_courses      # seeds DB from prolog/knowledge_base.pl
python manage.py runserver
```

Set `SWIPL_PATH` and `GEMINI_API_KEY` in `backend/.env`.

### Mobile

```bash
cd mobile
npm install
npx expo start
```

Update `BASE_URL` in `mobile/src/services/api.js` to your machine's LAN IP.
