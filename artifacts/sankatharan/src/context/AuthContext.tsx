import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export interface AuthUser {
  id: number;
  phone: string;
  name: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  setUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("sk_token");
    const storedUser = localStorage.getItem("sk_user");
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUserState(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("sk_token");
        localStorage.removeItem("sk_user");
      }
    }
    setLoading(false);
  }, []);

  function login(t: string, u: AuthUser) {
    setToken(t);
    setUserState(u);
    localStorage.setItem("sk_token", t);
    localStorage.setItem("sk_user", JSON.stringify(u));
  }

  function logout() {
    setToken(null);
    setUserState(null);
    localStorage.removeItem("sk_token");
    localStorage.removeItem("sk_user");
  }

  function setUser(u: AuthUser) {
    setUserState(u);
    localStorage.setItem("sk_user", JSON.stringify(u));
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
