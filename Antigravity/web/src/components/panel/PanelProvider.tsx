"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANG_LIST, type Lang } from "@/data/i18n";
import { getPanelLocale, type PanelLocaleData } from "@/data/panel-i18n";
import { authApi, type AuthUser } from "@/lib/auth-api";

interface PanelContextValue {
  user: AuthUser | null;
  setUser: (u: AuthUser | null) => void;
  authLoading: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: PanelLocaleData;
  logout: () => Promise<void>;
  formatNumber: (n: number | string) => string;
  formatDate: (iso: string | Date) => string;
  formatToman: (amount: number | string) => string;
}

const PanelContext = createContext<PanelContextValue | null>(null);

export function PanelProvider({ children }: { children: ReactNode }) {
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

  const t = getPanelLocale(lang);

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
      if (val === 0) return t.common.free;
      return `${new Intl.NumberFormat(t.intlLocale).format(val)} ${t.common.toman}`;
    },
    [t.intlLocale, t.common.free, t.common.toman]
  );

  return (
    <PanelContext.Provider
      value={{
        user,
        setUser,
        authLoading,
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
    </PanelContext.Provider>
  );
}

export function usePanel() {
  const ctx = useContext(PanelContext);
  if (!ctx) throw new Error("usePanel must be used inside PanelProvider");
  return ctx;
}
