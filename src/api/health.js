import { apiRequest } from "./client";

export async function checkHealth() {
  const started = Date.now();
  await apiRequest("/health");
  return Date.now() - started;
}
