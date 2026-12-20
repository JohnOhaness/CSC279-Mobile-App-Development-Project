// Searches the Steam store. Requests go through our own API (/api/steam/...), because
// Steam doesn't allow browsers to call it directly (no CORS headers), so the web build
// could never show Steam games. The API returns Steam's JSON unchanged.
// Steam's endpoints are unofficial, so Valve could change them at any time.
import { apiRequest } from "../api/client";

// The paginated list gives us a name and an image URL, and the app id is inside that URL
function appIdFromImage(url) {
  const match = /\/steam\/apps\/(\d+)/.exec(url || "");
  return match ? match[1] : null;
}

// Fallback: the quick title search (first page only)
export async function searchSteamGames(term, token) {
  const query = term.trim();
  if (query.length === 0) return [];
  const data = await apiRequest("/steam/suggest", { token, query: { term: query } });
  const items = Array.isArray(data.items) ? data.items : [];
  return items.map((item) => ({
    appId: String(item.id),
    name: item.name,
    image: item.tiny_image || null,
  }));
}

// Browse or search Steam games, one page at a time.
//   term empty  -> Steam's top sellers
//   term typed  -> matching games
//   start       -> how many results to skip (0 for the first page)
//   token       -> the logged-in user's token (the API route is protected)
// Returns { items, nextStart, hasMore }.
export async function browseSteam({ term = "", start = 0, token } = {}) {
  const query = term.trim();

  try {
    const data = await apiRequest("/steam/search", { token, query: { term: query, start } });
    const raw = Array.isArray(data.items) ? data.items : [];

    // Steam sometimes answers with an empty list when it doesn't like the request
    if (start === 0 && raw.length === 0 && query.length > 0) {
      throw new Error("Empty result list");
    }

    const items = [];
    for (const item of raw) {
      const appId = appIdFromImage(item.logo);
      if (appId && item.name)
        items.push({ appId, name: item.name, image: item.logo });
    }

    const nextStart = start + raw.length;
    const hasMore =
      raw.length > 0 &&
      (typeof data.total_count !== "number" || nextStart < data.total_count);
    return { items, nextStart, hasMore };
  } catch (error) {
    // Fall back to the quick title search so typing a title still works
    if (query.length === 0 || start > 0) throw error;
    const items = await searchSteamGames(query, token);
    return { items, nextStart: items.length, hasMore: false };
  }
}
