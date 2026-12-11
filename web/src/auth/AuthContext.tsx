import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loginRequest, logoutRequest, refreshSession, registerRequest } from "../api/client";
import type { SessionUser } from "../api/types";

type AuthState = {
  status: "loading" | "authenticated" | "anonymous";
  user: SessionUser | null;
};

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<SessionUser>;
  register: (email: string, password: string, confirmPassword: string) => Promise<SessionUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });

  useEffect(() => {
    let disposed = false;
    refreshSession().then((session) => {
      if (disposed) return;
      setState(session ? { status: "authenticated", user: session.user } : { status: "anonymous", user: null });
    });
    const expired = () => setState({ status: "anonymous", user: null });
    window.addEventListener("tex:auth-expired", expired);
    return () => {
      disposed = true;
      window.removeEventListener("tex:auth-expired", expired);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await loginRequest(email, password);
    setState({ status: "authenticated", user: session.user });
    return session.user;
  }, []);

  const register = useCallback(async (email: string, password: string, confirmPassword: string) => {
    const session = await registerRequest(email, password, confirmPassword);
    setState({ status: "authenticated", user: session.user });
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setState({ status: "anonymous", user: null });
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ ...state, login, register, logout }), [state, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
