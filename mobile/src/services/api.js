// ── API Service ───────────────────────────────────────────
// Placeholder — will be wired to Django backend later.
// For now, screens use mock data directly.

const BASE_URL = 'http://localhost:8000/api';

/**
 * Get course recommendations from the Prolog engine.
 * POST /api/recommend/prolog/
 */
export async function getRecommendationsProlog(preferences) {
  // TODO: Replace with real API call
  // const response = await fetch(`${BASE_URL}/recommend/prolog/`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(preferences),
  // });
  // return response.json();
}

/**
 * Get course recommendations from Gemini AI.
 * POST /api/recommend/ai/
 */
export async function getRecommendationsAI(preferences) {
  // TODO: Replace with real API call
  // const response = await fetch(`${BASE_URL}/recommend/ai/`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(preferences),
  // });
  // return response.json();
}
