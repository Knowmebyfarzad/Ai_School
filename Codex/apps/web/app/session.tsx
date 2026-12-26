"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";

export const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
type User = { email: string; displayName: string | null; permissions: string[] };
export type Session = { accessToken: string; user: User; expiresAt: string };

export function destination(user: User, locale: string) {
  const section = user.permissions.includes("admin.access") ? "admin" : "account";
  return `/${locale === "fa" ? "fa" : "en"}/${section}`;
}

async function restoreSession(): Promise<Session | null> {
  const csrf = document.cookie.split("; ").find(cookie => cookie.startsWith("ai_school_csrf="));
  if (!csrf) return null;
  const response = await fetch(`${apiBase}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRF-Token": csrf.slice("ai_school_csrf=".length) },
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Session unavailable");
  const { data } = await response.json();
  const profile = await fetch(`${apiBase}/auth/me`, {
    headers: { Authorization: `Bearer ${data.accessToken}` },
  });
  if (profile.status === 401) return null;
  if (!profile.ok) throw new Error("Profile unavailable");
  return { ...data, user: (await profile.json()).data };
}

type SessionState = {
  session: Session | null;
  loading: boolean;
  setSession: (value: Session) => void;
  logout: () => Promise<void>;
};
const Context = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const restored = await restoreSession();
        if (active) {
          setError("");
          setSession(restored);
        }
      } catch {
        if (active) setError("Connection failed. Please reload the page.");
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = window.setTimeout(refresh, session
      ? Math.max(1000, Date.parse(session.expiresAt) - Date.now() - 30000)
      : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [session]);

  async function logout() {
    if (!session) return;
    const response = await fetch(`${apiBase}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { Authorization: `Bearer ${session.accessToken}` },
    }).catch(() => null);
    if (!response?.ok) {
      setError("Sign out failed. Please try again.");
      return;
    }
    window.location.replace("/");
  }

  return (
    <Context.Provider value={{ session, loading, setSession, logout }}>
      {error && <p className="error" role="alert">{error}</p>}
      {children}
    </Context.Provider>
  );
}

export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("Session provider missing");
  return value;
}

export function useProtectedSession(section: "admin" | "account") {
  const { session, loading, logout } = useSession();
  const router = useRouter();
  const locale = useParams().locale === "fa" ? "fa" : "en";
  const path = session ? destination(session.user, locale) : `/${locale}/auth`;
  const allowed = path === `/${locale}/${section}`;
  useEffect(() => {
    if (!loading && !allowed) router.replace(path);
  }, [allowed, loading, path, router]);
  return { session: allowed ? session : null, logout, locale };
}
