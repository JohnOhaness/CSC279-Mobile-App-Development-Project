import { API_URL } from "./config";

const TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(message, status = 0, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, { method = "GET", body, token, query } = {}) {
  const params = new URLSearchParams(
    Object.entries(query ?? {}).filter(([, value]) => value !== undefined && value !== ""),
  ).toString();
  const url = API_URL + path + (params ? `?${params}` : "");

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      controller.signal.aborted
        ? `The server at ${API_URL} took too long to respond. Check that the backend is running and that this device can reach it.`
        : `Can't reach the server at ${API_URL}. Check that the backend is running and the API address is correct.`,
    );
  } finally {
    clearTimeout(timer);
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new ApiError(
      json?.error?.message ?? `Request failed (${response.status}).`,
      response.status,
      json?.error?.details,
    );
  }
  return json.data;
}
