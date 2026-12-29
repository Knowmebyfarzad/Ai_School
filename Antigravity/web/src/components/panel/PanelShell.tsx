"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LANG_LIST } from "@/data/i18n";
import { LiquidGlassTabBar, type LiquidGlassTabItem } from "@/components/ui/liquid-glass-tab-bar";
import { usePanel } from "./PanelProvider";

type PanelNavId = "overview" | "learning" | "orders" | "account";

function PanelTabSvg({ id }: { id: PanelNavId }) {
  if (id === "overview") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M11.18 3.22a1.3 1.3 0 0 1 1.64 0l7.4 6.18c.49.41.78 1.02.78 1.66v7.44A2.5 2.5 0 0 1 18.5 21h-3.75a1 1 0 0 1-1-1v-4.25a1.75 1.75 0 0 0-3.5 0V20a1 1 0 0 1-1 1H5.5A2.5 2.5 0 0 1 3 18.5v-7.44c0-.64.29-1.25.78-1.66l7.4-6.18Z" />
      </svg>
    );
  }
  if (id === "learning") {
    return (
      <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16A2.5 2.5 0 0 1 6.5 3Zm0 14a1 1 0 0 0-1 1v.5h13V17h-12Z" />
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
      <circle cx="12" cy="7.75" r="4" />
      <path d="M4.25 19.25c0-3.38 3.47-5.75 7.75-5.75s7.75 2.37 7.75 5.75c0 .83-.67 1.5-1.5 1.5H5.75c-.83 0-1.5-.67-1.5-1.5Z" />
    </svg>
  );
}

export default function PanelShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, lang, setLang, t, logout } = usePanel();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  useEffect(() => {
    const close = () => setLangMenuOpen(false);
    if (langMenuOpen) document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [langMenuOpen]);

  const isAdmin = Boolean(
    user?.permissions?.includes("admin.access") || user?.roles?.includes("super_admin")
  );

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

  const routes: { id: PanelNavId; href: string; label: string }[] = [
    { id: "overview", href: "/panel", label: t.nav.overview },
    { id: "learning", href: "/panel/learning", label: t.nav.learning },
    { id: "orders", href: "/panel/orders", label: t.nav.orders },
    { id: "account", href: "/panel/account", label: t.nav.account },
  ];

  const tabItems: LiquidGlassTabItem[] = routes.map((r) => ({
    id: r.id,
    label: r.label,
    icon: <PanelTabSvg id={r.id} />,
  }));

  const activeRoute =
    routes.find((r) => (r.href === "/panel" ? pathname === "/panel" : pathname.startsWith(r.href))) ??
    routes[0];

  return (
    <div dir={t.dir} className="min-h-screen bg-[#07080D] text-[#f3f4f6] flex flex-col overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 42% at 50% 0%, rgba(139, 92, 246, 0.09) 0%, rgba(214, 199, 178, 0.04) 40%, #07080D 75%)",
        }}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-white/10 bg-[#07080D]/80 backdrop-blur-xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#A78BFA]/25 to-[#D6C7B2]/20 border border-white/15 flex items-center justify-center text-xs font-bold text-white">
              AV
            </span>
          </Link>
          <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">
            {user.displayName || user.email}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-xs font-semibold text-[#C4B5FD] hover:bg-[#8B5CF6]/30 transition"
            >
              {t.brand.adminConsole}
            </Link>
          )}

          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/12 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
            >
              {lang.toUpperCase()}
            </button>

            {langMenuOpen && (
              <div className="liquid-glass-menu absolute top-[calc(100%+8px)] end-0 min-w-[180px] rounded-2xl p-1.5 z-50">
                {LANG_LIST.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLang(item.code);
                      setLangMenuOpen(false);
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
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-28">
        {children}
      </main>

      {/* Floating Liquid Glass Tab Bar Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-[470px] px-3 flex justify-center">
        <LiquidGlassTabBar
          items={tabItems}
          value={activeRoute?.id}
          dir={t.dir}
          onChange={(id) => {
            const target = routes.find((r) => r.id === id);
            if (target) router.push(target.href);
          }}
        />
      </div>
    </div>
  );
}
