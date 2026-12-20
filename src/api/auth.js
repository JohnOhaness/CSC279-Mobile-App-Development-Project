import { apiRequest } from "./client";

// Each returns { user, token }.
export const registerRequest = (email, password) =>
  apiRequest("/auth/register", { method: "POST", body: { email, password } });

export const loginRequest = (email, password) =>
  apiRequest("/auth/login", { method: "POST", body: { email, password } });

// Returns { user } if the saved token is still valid.
export const meRequest = (token) => apiRequest("/auth/me", { token });
