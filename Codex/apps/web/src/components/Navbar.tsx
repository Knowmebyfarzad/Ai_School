"use client";

import { useEffect, useState } from "react";
import { useSession, destination } from "../../app/session";
import { LANG_LIST, type Lang, type LocaleData } from "@/data/i18n";

interface NavbarProps {
  t: LocaleData;
  lang: Lang;
  onSelectLang: (l: Lang) => void;
}

export default function Navbar({ t, lang, onSelectLang }: NavbarProps) {
  const { session } = useSession();
  const locale = lang === "fa" ? "fa" : "en";
  const accountUrl = session ? destination(session.user, locale) : `/${locale}/auth`;
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => setLangMenuOpen(false);
    if (langMenuOpen) document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [langMenuOpen]);

  const links = [
    { href: "#top", label: t.nav.home, active: true },
    { href: "#credibility", label: t.nav.about },
    { href: "#story", label: t.nav.projects },
    { href: "#curriculum", label: t.nav.skills },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="liquid-glass rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
            {/* Logo & Subtitle */}
            <a href="#top" className="flex items-center gap-3 shrink-0">
              <span className="text-xl sm:text-2xl font-bold tracking-wider bg-gradient-to-r from-white to-[#D6C7B2] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(214,199,178,0.3)]">
                AV
              </span>
              <span className="h-5 w-px bg-white/20" aria-hidden="true" />
              <span className="flex flex-col leading-tight">
                <strong className="text-xs sm:text-sm font-semibold text-white tracking-wide">
                  Amirreza Vision
                </strong>
                <span className="text-[10px] text-slate-400 hidden sm:block">
                  {t.nav.role}
                </span>
              </span>
            </a>

            {/* Center Liquid Glass Nav */}
            <nav
              className="hidden min-[960px]:flex items-center gap-6 lg:gap-7"
              aria-label="Main"
            >
              {links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium relative py-1 transition-colors ${
                    item.active
                      ? "text-white"
                      : "text-gray-300/80 hover:text-white"
                  }`}
                >
                  {item.label}
                  {item.active && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#D6C7B2] rounded-full nav-glow" />
                  )}
                </a>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* 6-Language Dropdown */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((v) => !v)}
                  className="liquid-glass-pill px-3 py-1.5 rounded-full text-xs font-bold text-blue-100 hover:bg-white/10 transition flex items-center gap-1.5"
                  aria-haspopup="listbox"
                  aria-expanded={langMenuOpen}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-blue-300" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                    <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                  <span>{lang.toUpperCase()}</span>
                </button>

                {langMenuOpen && (
                  <div
                    role="listbox"
                    className="liquid-glass-menu absolute top-[calc(100%+10px)] end-0 min-w-[185px] rounded-2xl p-1.5 z-50"
                  >
                    {LANG_LIST.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={lang === item.code}
                        onClick={() => {
                          onSelectLang(item.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                          lang === item.code
                            ? "bg-blue-500/25 text-white"
                            : "text-gray-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[10px] font-bold text-blue-300/80 uppercase">
                          {item.code}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <a
                href={accountUrl}
                className="shrink-0 rounded-full bg-[#D6C7B2] px-3 py-1.5 text-xs font-bold hover:bg-white"
              >
                <span className="text-[#07080D]">
                  {session ? (lang === "fa" ? "حساب من" : "My account") : (lang === "fa" ? "ورود" : "Sign in")}
                </span>
              </a>
              <a
                href="#contact"
                className="hidden min-[1101px]:inline-flex liquid-glass-pill text-xs sm:text-sm font-medium text-white px-4 py-1.5 rounded-full items-center gap-2 hover:bg-white/10 transition btn-glow"
              >
                <span>{t.nav.talk}</span>
                <span className={lang === "fa" ? "rotate-180 inline-block" : ""}>→</span>
              </a>

              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="min-[960px]:hidden w-8 h-8 rounded-full liquid-glass-pill flex flex-col items-center justify-center gap-1"
                aria-label="Menu"
              >
                <i
                  className={`block w-3.5 h-[1.5px] bg-white transition-transform ${
                    drawerOpen ? "translate-y-[2.7px] rotate-45" : ""
                  }`}
                />
                <i
                  className={`block w-3.5 h-[1.5px] bg-white transition-transform ${
                    drawerOpen ? "-translate-y-[2.7px] -rotate-45" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Floating Liquid Glass Mobile Menu */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-md min-[960px]:hidden flex items-start justify-center pt-20 px-4"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="liquid-glass-menu w-full max-w-sm rounded-3xl p-5 flex flex-col gap-1.5 anim-up"
            onClick={(e) => e.stopPropagation()}
          >
            {links.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`px-4 py-3 rounded-2xl text-sm font-semibold flex items-center justify-between transition ${
                  item.active
                    ? "bg-blue-500/20 text-white border border-blue-400/30"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <span>{item.label}</span>
                <span className="text-xs text-blue-300/80">
                  {lang === "fa" ? "←" : "→"}
                </span>
              </a>
            ))}
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
              {LANG_LIST.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onSelectLang(item.code);
                    setDrawerOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
                    lang === item.code
                      ? "bg-blue-500/30 border-blue-400 text-white"
                      : "border-white/10 text-gray-300 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
