<div align="center">

# Smart Study Advisor

[![CI](https://img.shields.io/github/actions/workflow/status/janamirashed/smart-study-advisor/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/janamirashed/smart-study-advisor/actions/workflows/ci.yml)
[![Python](https://img.shields.io/badge/Python-3-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-DRF-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![React Native](https://img.shields.io/badge/React_Native-Expo-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactnative.dev/)

<sub>
<a href="#overview">Overview</a> &nbsp;·&nbsp;
<a href="#architecture">Architecture</a> &nbsp;·&nbsp;
<a href="#screenshots">Screenshots</a> &nbsp;·&nbsp;
<a href="#features">Features</a> &nbsp;·&nbsp;
<a href="#tech-stack">Tech Stack</a> &nbsp;·&nbsp;
<a href="#structure">Structure</a> &nbsp;·&nbsp;
<a href="#run-locally">Run Locally</a>
</sub>

</div>

---

A hybrid AI course recommendation system combining logic programming (SWI-Prolog) and generative AI (Gemini), served by a Django REST API with a React Native mobile frontend.

## Overview

Given a student's completed courses, difficulty preference, and topic interests, the system produces course recommendations through two selectable modes: a Prolog logic engine that deterministically checks prerequisites and constraint rules, and a Gemini AI engine that reasons over the same profile using natural language. Both share the same Django API and return results in the same structure.

## Architecture

| Component | Technology | Role |
| :--- | :--- | :--- |
| Logic Engine | SWI-Prolog | Deterministic prerequisite checking and constraint-based recommendation via backward-chaining inference |
| AI Engine | Gemini API | Natural-language reasoning for flexible, context-aware recommendations and per-course explanations |
| Backend | Django REST | Orchestrates both engines, applies fallback logic, serializes results uniformly |
| Database | SQLite + Django ORM | Stores course catalogue seeded from the Prolog knowledge base |
| Mobile | React Native / Expo | Cross-platform UI for preference input and animated recommendation display |

## Screenshots

<div align="center">
  <img src="assets/4.jpg" width="24%" alt="Advisor mode" />
  <img src="assets/7.jpg" width="24%" alt="Course selection" />
  <img src="assets/6.jpg" width="24%" alt="Recommendations" />
  <img src="assets/9.jpg" width="24%" alt="Course details" />
</div>

<p align="center">
  <sub>Demo video: <a href="assets/smart-study-advisor.mp4">assets/smart-study-advisor.mp4</a></sub>
</p>

## Features

**Prolog Mode**
- Three-tier fallback: exact match → topic match → prerequisite-only match
- Transparent, traceable reasoning; every recommendation maps to a specific rule
- Knowledge base encodes 4 years of courses with prerequisites and topic tags

**Gemini AI Mode**
- Sends structured student profile to Gemini Flash
- Returns 3-5 recommendations each with a natural-language `reason` field
- Handles edge cases where Prolog rules are too narrow

**Mobile App**
- Course selection grouped by year in expandable accordions
- Staggered slide/fade animation on results
- Consistent UI across both advisor modes

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Backend | Python 3, Django REST Framework |
| Logic | SWI-Prolog (via subprocess bridge) |
| AI | Gemini API (`google-generativeai` SDK) |
| Database | SQLite (seeded from Prolog KB) |
| Mobile | React Native, Expo |

## Structure

<details>
<summary><b>View directory tree</b></summary>

```text
smart-study-advisor/
├── .github/workflows/ci.yml
├── assets/
│   ├── 1.jpg ... 9.jpg           # Mobile app screenshots
│   └── smart-study-advisor.mp4   # Demo video
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── advisor/                  # Models, serializers, views, Prolog & AI services
│   └── smart_advisor/            # Django project settings & URLs
├── mobile/
│   ├── App.js
│   ├── package.json
│   └── src/                      # Screens, components, API service
└── prolog/
    ├── knowledge_base.pl         # 4-year course catalog & prerequisites
    ├── rules.pl                  # Recommendation rules
    └── queries.pl                # Query helpers
```

</details>

## Run Locally

**Prerequisites:** Python 3, Node.js 18+, SWI-Prolog, Gemini API key

**Backend**
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_courses
python manage.py runserver
```
Set `SWIPL_PATH` and `GEMINI_API_KEY` in `backend/.env`.

**Mobile**
```bash
cd mobile
npm install
npx expo start
```
Update `BASE_URL` in `mobile/src/services/api.js` to your machine's LAN IP.

## Authors

Jana Rashed · Esraa AbdElHay · Nour Saraf

---

<div align="center">
<sub>
<strong>Jana Rashed</strong> &nbsp;·&nbsp;
<a href="https://github.com/janamirashed">GitHub</a> &nbsp;·&nbsp;
<a href="https://www.linkedin.com/in/jana-rashed/">LinkedIn</a> &nbsp;·&nbsp;
<a href="https://janamirashed.github.io/my-portfolio/">Portfolio</a>
</sub>
</div>
