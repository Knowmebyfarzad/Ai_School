"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LANG_LIST } from "@/data/i18n";
import { LiquidGlassTabBar, type LiquidGlassTabItem } from "@/components/ui/liquid-glass-tab-bar";
import { useAdmin } from "./AdminProvider";

type AdminNavId = "dashboard" | "users" | "catalog" | "orders" | "system";

function TabSvg({ id }: { id: AdminNavId }) {
  if (id === "dashboard") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M4 4h7v9H4V4Zm9 0h7v5h-7V4Zm0 7h7v9h-7v-9ZM4 15h7v5H4v-5Z" />
      </svg>
    );
  }
  if (id === "users") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <circle cx="9" cy="7.5" r="3.75" />
        <path d="M2.5 19.5c0-3 3-5 6.5-5s6.5 2 6.5 5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1ZM16.5 10.75a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Zm1.75 3.75c2.2.45 3.75 1.95 3.75 4.25a1 1 0 0 1-1 1h-3.6a6.4 6.4 0 0 0-.85-3.25c.55-.8 1.05-1.45 1.7-2Z" />
      </svg>
    );
  }
  if (id === "catalog") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5 2.5 7.5 12 12.5l9.5-5L12 2.5ZM2.5 12.5l9.5 5 9.5-5M2.5 17.5l9.5 5 9.5-5" />
      </svg>
    );
  }
  if (id === "orders") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M7 3h10a2 2 0 0 1 2 2v14.5a1 1 0 0 1-1.5.86L15 18.8l-3 1.7-3-1.7-2.5 1.56A1 1 0 0 1 5 19.5V5a2 2 0 0 1 2-2Zm2 5v2h6V8H9Zm0 4v2h4v-2H9Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5 4 6v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V6l-8-3.5Zm0 6.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" />
    </svg>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, hasAdminAccess, can, lang, setLang, t, logout } = useAdmin();
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const close = () => setLangOpen(false);
    if (langOpen) document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [langOpen]);

  if (authLoading) {
    return (
      <div dir={t.dir} className="min-h-screen bg-[#07080D] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#A78BFA]/30 border-t-[#A78BFA] rounded-full animate-spin" />
          <span className="text-xs text-slate-400">{t.common.loading}</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!hasAdminAccess) {
    return (
      <div dir={t.dir} className="min-h-screen bg-[#07080D] text-[#f3f4f6] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl border border-white/12 bg-[#0C0E16] p-8 text-center space-y-5">
          <h1 className="text-xl font-bold text-white">{t.auth.forbiddenTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.auth.forbiddenDesc}</p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/panel" className="flex-1 py-2.5 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold">
              {t.auth.goToPanel}
            </Link>
            <button type="button" onClick={() => logout()} className="flex-1 py-2.5 rounded-full border border-white/15 text-xs text-slate-300">
              {t.auth.signOut}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const routes: { id: AdminNavId; href: string; label: string; visible: boolean }[] = [
    { id: "dashboard", href: "/admin", label: t.nav.dashboard, visible: true },
    { id: "users", href: "/admin/users", label: t.nav.users, visible: can("users.read") },
    { id: "catalog", href: "/admin/catalog", label: t.nav.catalog, visible: can("catalog.read") },
    { id: "orders", href: "/admin/orders", label: t.nav.orders, visible: can("orders.read") },
    { id: "system", href: "/admin/system", label: t.nav.system, visible: can("audit.read") || can("settings.manage") },
  ];

  const visibleRoutes = routes.filter((r) => r.visible);
  const tabItems: LiquidGlassTabItem[] = visibleRoutes.map((r) => ({
    id: r.id,
    label: r.label,
    icon: <TabSvg id={r.id} />,
  }));

  const activeRoute =
    visibleRoutes.find((r) => (r.href === "/admin" ? pathname === "/admin" : pathname.startsWith(r.href))) ??
    visibleRoutes[0];

  return (
    <div dir={t.dir} className="min-h-screen bg-[#07080D] text-[#f3f4f6] flex flex-col overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 40% at 50% 0%, rgba(139, 92, 246, 0.09) 0%, rgba(148, 163, 184, 0.03) 42%, #07080D 75%)",
        }}
      />

      {/* Top Executive Header */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-white/10 bg-[#07080D]/85 backdrop-blur-xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/admin" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6]/35 to-[#D6C7B2]/20 border border-white/15 flex items-center justify-center text-sm font-bold text-white">
              AV
            </span>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-bold text-white">{t.brand.title}</span>
              <span className="text-[11px] text-[#A78BFA]">{t.brand.subtitle}</span>
            </div>
          </Link>
          <span className="h-4 w-px bg-white/15 hidden sm:block" />
          <span className="text-xs sm:text-sm font-semibold text-slate-200 truncate">{activeRoute?.label}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/panel"
            className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            {t.brand.backToPanel}
          </Link>

          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/12 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
            >
              {lang.toUpperCase()}
            </button>
            {langOpen && (
              <div className="liquid-glass-menu absolute top-[calc(100%+8px)] end-0 min-w-[180px] rounded-2xl p-1.5 z-50">
                {LANG_LIST.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLang(item.code);
                      setLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                      lang === item.code ? "bg-[#8B5CF6]/25 text-white" : "text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] font-bold text-[#A78BFA] uppercase">{item.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => logout()}
            className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/12 text-xs text-slate-300 hover:text-red-300 transition"
          >
            {t.nav.logout}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-28">
        {children}
      </main>

      {/* Floating Liquid Glass Tab Bar Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[470px] px-3 flex justify-center">
        <LiquidGlassTabBar
          items={tabItems}
          value={activeRoute?.id}
          dir={t.dir}
          onChange={(id) => {
            const target = visibleRoutes.find((r) => r.id === id);
            if (target) router.push(target.href);
          }}
        />
      </div>
    </div>
  );
}
