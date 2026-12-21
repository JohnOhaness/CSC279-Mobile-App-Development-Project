import { apiRequest } from "./client";

export const fetchGames = (token, filters) => apiRequest("/games", { token, query: filters });

export const fetchGame = (token, id) => apiRequest(`/games/${id}`, { token });

export const createGame = (token, game) => apiRequest("/games", { method: "POST", token, body: game });

export const updateGame = (token, id, changes) =>
  apiRequest(`/games/${id}`, { method: "PUT", token, body: changes });

export const deleteGame = (token, id) => apiRequest(`/games/${id}`, { method: "DELETE", token });
