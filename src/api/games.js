import { apiRequest } from "./client";

// All of these need the logged-in user's token.

// filters: { search?, status? } -> { games }
export const fetchGames = (token, filters) => apiRequest("/games", { token, query: filters });

// -> { game }
export const fetchGame = (token, id) => apiRequest(`/games/${id}`, { token });

// -> { game }
export const createGame = (token, game) => apiRequest("/games", { method: "POST", token, body: game });

// changes: only the fields to update -> { game }
export const updateGame = (token, id, changes) =>
  apiRequest(`/games/${id}`, { method: "PUT", token, body: changes });

// -> { id }
export const deleteGame = (token, id) => apiRequest(`/games/${id}`, { method: "DELETE", token });
