import { apiRequest } from "./client";

// GET /api/health - checks that the backend can be reached.
// Resolves to the response time in milliseconds; throws an ApiError if it fails.
export async function checkHealth() {
  const started = Date.now();
  await apiRequest("/health");
  return Date.now() - started;
}
