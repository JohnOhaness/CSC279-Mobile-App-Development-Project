import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { loginRequest, meRequest, registerRequest } from "../api/auth";
import { clearSession, loadSession, saveSession } from "../api/session";

const AuthContext = createContext(null);

const SESSION_EXPIRED = "Your session has expired. Please log in again.";

// Shares the logged-in user and their token with every screen.
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // { token, user } or null
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  // Why the user was logged out without pressing "Log out" (e.g. their token expired).
  // The login screen shows it, then clears it once they log in again.
  const [logoutReason, setLogoutReason] = useState("");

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
            setLogoutReason(e.message || SESSION_EXPIRED);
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
    setLogoutReason("");
    setSession({ token, user });
  }

  const login = async (email, password) => startSession(await loginRequest(email.trim(), password));
  const register = async (email, password) => startSession(await registerRequest(email.trim(), password));

  const logout = useCallback(async () => {
    setSession(null);
    setError("");
    setLogoutReason("");
    await clearSession().catch(() => {});
  }, []);

  // Logs out because the API rejected the token (401), and remembers why so the
  // login screen can explain it instead of the user being thrown out silently.
  const endSession = useCallback(async (reason) => {
    setSession(null);
    setError("");
    setLogoutReason(reason || SESSION_EXPIRED);
    await clearSession().catch(() => {});
  }, []);

  const clearLogoutReason = useCallback(() => setLogoutReason(""), []);

  const value = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    email: session?.user.email ?? "",
    isLoggedIn: Boolean(session),
    login,
    register,
    logout,
    endSession,
    logoutReason,
    clearLogoutReason,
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
