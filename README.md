# Smart Advisor — Course Recommendation System

> Django REST + SWI-Prolog + Gemini AI + React Native (Expo)

A hybrid AI course advisory system that combines **logic programming** (SWI-Prolog) and **generative AI** (Gemini API) to recommend university courses based on a student's completed courses, difficulty preference, and topic interests.

---

## Architecture

The system is composed of three distinct layers: a React Native mobile front-end, a Django REST API back-end, and two AI/logic engines (SWI-Prolog and the Gemini API). The table below summarises where each paradigm is used and why it fits the problem it solves.

| Component | Paradigm / Technology | Where it is used | Why it fits |
|---|---|---|---|
| **SWI-Prolog** (Logic Engine) | Logic Programming | `prolog/rules.pl` — `recommend/2`, `all_recommendations/2`, `topic_recommendations/2`, `can_unlock/2` | Course eligibility is a constraint-satisfaction problem: Prolog's backward-chaining inference gives deterministic, explainable results. |
| **Gemini API** (LLM Engine) | Generative AI / Large Language Model | `backend/advisor/services/ai_service.py` — `get_ai_recommendations()` | Natural-language reasoning about student profiles allows flexible, context-aware recommendations that go beyond rigid rule matching. Good fallback when no exact rule match exists. |
| **Django REST API** | MVC / Service-Oriented Architecture | `backend/advisor/views.py` — `/api/recommend/prolog/`, `/api/recommend/ai/` | Decouples the two AI engines from the client. The view layer orchestrates fallback logic (exact → topic → can_unlock) and serialises results uniformly. |
| **SQLite + Django ORM** | Relational (Object-Relational Mapping) | `backend/advisor/models.py` — `Course`, `Topic`; seeded from Prolog KB via management command | Stores the canonical course catalogue. The Prolog knowledge base is the single source of truth; the DB is derived from it, avoiding duplication. |
| **React Native / Expo** (Mobile UI) | Declarative Component Model | `mobile/src/screens/HomeScreen.js`, `ResultsScreen.js`; `mobile/src/components/RecommendationCard.js` | Cross-platform mobile with a single codebase. Declarative state (`useState`/`useEffect`) maps cleanly onto the student preference form and animated results view. |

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

The AI mode excels where the Prolog rules are too narrow — for instance, when a student's interest topics span an unusual combination or when the desired difficulty is not yet available for their unlocked courses. The LLM can reason across these edge cases using world knowledge about course content.

---

## Mobile Front-End

The React Native app provides two screens:

- **HomeScreen** — collects student name, completed courses (grouped by year in accordions), difficulty preference, interests, and advisor mode (Prolog or AI). Uses `useEffect` to fetch the live course list from the Django API on mount, so the UI stays in sync with the knowledge base.
- **ResultsScreen** — posts the preferences to the selected endpoint, animates the results in with staggered slide+fade transitions, and renders each recommendation in a colour-coded `RecommendationCard` component showing the course name, code, difficulty, reason/topic, and prerequisites.

Both screens share the same soft green/dusty-rose palette and respect the same response shape, so the user experience is consistent regardless of the advisor mode selected.

---

## Reflection

### Prolog — Strengths and Limitations

Prolog's declarative style maps perfectly onto the prerequisite graph: a rule like `prerequisites_met/2` is a direct transcription of the problem statement — all prerequisites must be completed.

The inference engine is transparent: given a recommendation, it is trivial to trace exactly which rules are fired. This explainability is valuable in an academic advising context where students and staff may need to audit or challenge a recommendation.

The principal limitation is brittleness. The three-tier fallback (`all_recommendations` → `topic_recommendations` → `can_unlock`) was introduced precisely because the strict conjunction of four conditions (prerequisites + difficulty + interest + not already completed) produced empty result sets for students with atypical profiles. The rules encode exactly what the developers anticipated.

### Gemini AI — Strengths and Limitations

The LLM approach inverts the trade-off: it generalises readily — even hallucinating plausible-sounding courses in some cases — but provides no formal guarantees.

A student whose interest topics do not appear in the prompt may still receive relevant suggestions because the model reasons about course content rather than topic identifiers. Crucially, the model returns a `reason` field for each course, giving the student a natural-language explanation that Prolog cannot produce.

The downside is non-determinism and potential factual errors. The model may recommend a course the student has already completed, or suggest a course that does not exist in the curriculum. The current implementation does not cross-validate AI results against the database, which is a known gap.

### Preferred Approach for a Real System

For a real AI course advisory system the ideal architecture is a hybrid that uses each paradigm where it is strongest:

- **Prolog (or a graph-based constraint solver) as the eligibility gate.** Before any recommendation is surfaced, the system must verify that the student satisfies all prerequisites. This is a hard constraint that should never be delegated to a probabilistic model.
- **An LLM as the ranking and explanation layer.** Given the Prolog-filtered candidate set, the LLM ranks courses by relevance to the student's expressed interests and career goals, and drafts a concise, personalised explanation. This keeps the creative, language-generation strengths of the model in scope while removing its weakest point (constraint satisfaction).
- **A relational database as the canonical source of truth.** All structured facts (courses, prerequisites, credit hours) live in the DB, seeded from and validated against the Prolog knowledge base. The LLM never reads or writes the DB directly — it only sees a filtered, serialised snapshot.

This layered design would give the system the deterministic correctness of symbolic AI for constraint checking, the natural-language reasoning of generative AI for personalisation, and the transactional reliability of a relational store for data integrity. It reflects the direction industry tooling is moving: retrieval-augmented generation (RAG) pipelines with structured knowledge sources feeding an LLM.

In summary, neither Prolog nor the LLM alone is sufficient. Prolog excels at structured, verifiable reasoning but cannot handle ambiguity or produce friendly explanations. The LLM excels at natural language and generalisation but cannot be trusted to respect hard constraints without a formal check. The two paradigms are complementary, and a mature advising system should use both.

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

**Result:** Gemini returned 4 courses — Introduction to Computer Science (CSE 121), Linear Algebra (MATH 210), Fundamentals of Artificial Intelligence (CSE 330), and a fourth course — each accompanied by a natural-language justification (e.g. *"AI and Machine Learning are heavily based on linear algebra; this is the logical next step after Math-1"*). The recommendations are contextually sensible, but the course codes and names do not exist in the actual knowledge base, demonstrating the LLM's known limitation: without a prerequisite gate it can hallucinate plausible-sounding but non-existent entries. This confirms that the Gemini mode is best paired with a validation layer in production.

---

## Project Structure

```
.
├── backend/
│   ├── advisor/
│   │   ├── models.py           # Course, Topic Django models
│   │   ├── serializers.py      # DRF serializers
│   │   ├── views.py            # API endpoints + Prolog fallback logic
│   │   ├── urls.py
│   │   └── services/
│   │       ├── prolog_service.py   # SWI-Prolog subprocess bridge
│   │       └── ai_service.py       # Gemini API integration
│   │   └── management/commands/
│   │       └── seed_courses.py     # Seeds DB from knowledge_base.pl
│   └── smart_advisor/
│       └── settings.py
├── prolog/
│   ├── knowledge_base.pl       # Course facts + prerequisite graph + topic tags
│   ├── rules.pl                # recommend/2, all_recommendations/2, fallback rules
│   └── queries.pl              # Sample student queries for testing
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
└── assets/                     # Screenshots used in this README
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
