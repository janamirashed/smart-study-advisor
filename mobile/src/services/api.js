const BASE_URL = "http://192.168.1.8:8000/api"; // Host machine LAN IP
export async function fetchCourses() {
  const response = await fetch(`${BASE_URL}/courses/`);
  if (!response.ok)
    throw new Error(`Failed to fetch courses: ${response.status}`);
  return response.json();
}

export async function getRecommendationsProlog(body) {
  const response = await fetch(`${BASE_URL}/recommend/prolog/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Prolog request failed: ${response.status}`);
  }
  return response.json();
}

export async function getRecommendationsAI(body) {
  const response = await fetch(`${BASE_URL}/recommend/ai/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `AI request failed: ${response.status}`);
  }
  return response.json();
}
