import { createContext, useCallback, useContext, useEffect, useState } from "react";

import * as gamesApi from "../api/games";
import { useAuth } from "../context/AuthContext";

export const STATUSES = ["backlog", "playing", "completed", "dropped", "wishlist"];

// API game -> the shape the screens already use (timestamps as numbers, Steam id as text).
function fromApi(game) {
  return {
    ...game,
    steamAppId: game.steamAppId == null ? null : String(game.steamAppId),
    addedAt: Date.parse(game.createdAt),
    completedAt: game.completedAt ? Date.parse(game.completedAt) : null,
  };
}

// Form data -> the fields the API accepts. The server works out completedAt itself.
function toApi(data) {
  const body = { ...data };
  if ("steamAppId" in body) body.steamAppId = body.steamAppId ? Number(body.steamAppId) : null;
  return body;
}

const LibraryContext = createContext(null);

// Shares the logged-in user's games (loaded from the API) with every screen, so a change
// made in the Library tab shows up straight away on Home, Profile, News and Deals.
export function LibraryProvider({ children }) {
  const { token, endSession } = useAuth();
  const [games, setGames] = useState([]);
  const [loaded, setLoaded] = useState(false); // true after the first successful load
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // A short confirmation ("Removed Hades.") shown on the Library screen, even when the
  // action happened on another screen such as the game details page.
  const [notice, setNotice] = useState(null); // { text, isError } or null

  const refresh = useCallback(async () => {
    if (!token) {
      setGames([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await gamesApi.fetchGames(token);
      setGames(data.games.map(fromApi));
      setLoaded(true);
    } catch (e) {
      if (e.status === 401) endSession(e.message); // token expired: back to the login screen
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, endSession]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Runs one API call. A 401 logs out; a 404 means the game is gone, so reload the list.
  // The error is re-thrown so the screen can show its message.
  async function call(request) {
    try {
      return await request();
    } catch (e) {
      if (e.status === 401) endSession(e.message);
      if (e.status === 404) refresh();
      throw e;
    }
  }

  // GET /api/games/:id - the latest copy of one game. It also replaces that game in the
  // shared list, so every screen shows the same data.
  async function loadGame(id) {
    const { game } = await call(() => gamesApi.fetchGame(token, id));
    const loadedGame = fromApi(game);
    setGames((prev) => prev.map((g) => (g.id === loadedGame.id ? loadedGame : g)));
    return loadedGame;
  }

  async function addGame(data) {
    const { game } = await call(() => gamesApi.createGame(token, toApi(data)));
    const added = fromApi(game);
    setGames((prev) => [added, ...prev]);
    return added;
  }

  async function updateGame(id, changes) {
    const { game } = await call(() => gamesApi.updateGame(token, id, toApi(changes)));
    const updated = fromApi(game);
    setGames((prev) => prev.map((g) => (g.id === id ? updated : g)));
    return updated;
  }

  async function deleteGame(id) {
    await call(() => gamesApi.deleteGame(token, id));
    setGames((prev) => prev.filter((g) => g.id !== id));
  }

  const value = {
    games,
    loaded,
    loading,
    error,
    refresh,
    notice,
    setNotice,
    loadGame,
    addGame,
    updateGame,
    deleteGame,
    setStatus: (id, status) => updateGame(id, { status }),
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside <LibraryProvider>");
  return ctx;
}
