import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { loginRequest, meRequest, registerRequest } from "../api/auth";
import { clearSession, loadSession, saveSession } from "../api/session";

const AuthContext = createContext(null);

const SESSION_EXPIRED = "Your session has expired. Please log in again.";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [logoutReason, setLogoutReason] = useState("");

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
          if (active && e.status === 401) {
            await clearSession().catch(() => {});
            setSession(null);
            setLogoutReason(e.message || SESSION_EXPIRED);
          }
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  async function startSession({ token, user }) {
    try {
      await saveSession({ token, user });
    } catch {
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
