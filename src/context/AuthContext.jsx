import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { loginRequest, meRequest, registerRequest } from "../api/auth";
import { clearSession, loadSession, saveSession } from "../api/session";

const AuthContext = createContext(null);

// Shares the logged-in user and their token with every screen.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // { token, user } or null
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  // On app start: restore the saved login, then ask the API whether the token is still valid.
  useEffect(() => {
    let active = true;
    loadSession()
      .then(async (saved) => {
        if (!active) return;
        setSession(saved);
        setLoaded(true);
        if (!saved) return;
        try {
          const { user } = await meRequest(saved.token);
          if (active) setSession({ token: saved.token, user });
        } catch (e) {
          // 401 = expired or invalid token, so log out. If the server just can't be
          // reached, keep the saved login and let the screens show the connection error.
          if (active && e.status === 401) {
            await clearSession().catch(() => {});
            setSession(null);
          }
        }
      })
      .catch(() => {
        // Unreadable saved login: just show the login screen.
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  async function startSession({ token, user }) {
    try {
      await saveSession({ token, user });
    } catch {
      // Still log in for this run, but tell the user it won't survive a restart.
      setError("Logged in, but your login couldn't be saved on this device.");
    }
    setSession({ token, user });
  }

  const login = async (email, password) => startSession(await loginRequest(email.trim(), password));
  const register = async (email, password) => startSession(await registerRequest(email.trim(), password));

  const logout = useCallback(async () => {
    setSession(null);
    setError("");
    await clearSession().catch(() => {});
  }, []);

  const value = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    email: session?.user.email ?? "",
    isLoggedIn: Boolean(session),
    login,
    register,
    logout,
    loaded,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
