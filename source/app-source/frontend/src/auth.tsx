import React, { createContext, useContext, useEffect, useState } from "react";
import { api, loadToken, setToken } from "@/src/api";

export type User = {
  id: string; email: string; name: string; role: "student" | "instructor" | "admin"; program?: string;
  privacy: { share_progress_with_instructor: boolean; save_transcripts: boolean; allow_messages: boolean };
};

type Ctx = {
  user: User | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, program?: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};
const AuthContext = createContext<Ctx>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try { setUser(await api<User>("/auth/me")); } catch { await setToken(null); setUser(null); }
  };
  useEffect(() => {
    (async () => { if (await loadToken()) await refresh(); setLoading(false); })();
  }, []);

  const login = async (email: string, password: string) => {
    const r = await api("/auth/login", { body: { email, password } });
    await setToken(r.token); setUser(r.user);
  };
  const register = async (name: string, email: string, password: string, program?: string) => {
    const r = await api("/auth/register", { body: { name, email, password, program } });
    await setToken(r.token); setUser(r.user);
  };
  const logout = async () => { await setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
