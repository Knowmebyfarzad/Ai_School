"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANG_LIST, type Lang } from "@/data/i18n";
import { getAdminLocale, type AdminLocaleData } from "@/data/admin-i18n";
import { authApi, type AuthUser } from "@/lib/auth-api";

interface AdminContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  hasAdminAccess: boolean;
  can: (permission: string) => boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: AdminLocaleData;
  logout: () => Promise<void>;
  formatNumber: (n: number | string) => string;
  formatDate: (iso: string | Date) => string;
  formatToman: (amount: number | string) => string;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("vp-lang") as Lang | null;
    if (saved && LANG_LIST.some((l) => l.code === saved)) {
      setLangState(saved);
    }
  }, []);

  const t = getAdminLocale(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    localStorage.setItem("vp-lang", lang);
  }, [lang, t.dir]);

  useEffect(() => {
    let active = true;
    authApi
      .refresh()
      .then((u) => {
        if (!active) return;
        if (!u) {
          router.replace("/auth");
          return;
        }
        setUser(u);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    router.replace("/auth");
  }, [router]);

  const permissions = user?.permissions ?? [];
  const roles = user?.roles ?? [];
  const hasAdminAccess = Boolean(
    user && (permissions.includes("admin.access") || roles.includes("super_admin") || permissions.length > 0)
  );

  const can = useCallback(
    (permission: string) => permissions.includes(permission) || roles.includes("super_admin"),
    [permissions, roles]
  );

  const formatNumber = useCallback(
    (n: number | string) => {
      const val = Number(n ?? 0);
      if (!Number.isFinite(val)) return String(n ?? 0);
      return new Intl.NumberFormat(t.intlLocale).format(val);
    },
    [t.intlLocale]
  );

  const formatDate = useCallback(
    (iso: string | Date) => {
      try {
        return new Intl.DateTimeFormat(t.intlLocale, {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(new Date(iso));
      } catch {
        return "—";
      }
    },
    [t.intlLocale]
  );

  const formatToman = useCallback(
    (amount: number | string) => {
      const val = Number(amount ?? 0);
      if (!Number.isFinite(val)) return String(amount ?? 0);
      return `${new Intl.NumberFormat(t.intlLocale).format(val)} ${t.common.toman}`;
    },
    [t.intlLocale, t.common.toman]
  );

  return (
    <AdminContext.Provider
      value={{
        user,
        authLoading,
        hasAdminAccess,
        can,
        lang,
        setLang,
        t,
        logout,
        formatNumber,
        formatDate,
        formatToman,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
