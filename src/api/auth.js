import { apiRequest } from "./client";

export const registerRequest = (email, password) =>
  apiRequest("/auth/register", { method: "POST", body: { email, password } });

export const loginRequest = (email, password) =>
  apiRequest("/auth/login", { method: "POST", body: { email, password } });

export const meRequest = (token) => apiRequest("/auth/me", { token });
