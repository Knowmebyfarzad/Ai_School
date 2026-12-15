"use client";

import { LANG_LIST, type Lang, type LocaleData } from "@/data/i18n";

interface FooterProps {
  t: LocaleData;
  lang: Lang;
  onSelectLang: (l: Lang) => void;
}

export default function Footer({ t, lang, onSelectLang }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#05060A] py-14 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="#top" className="inline-flex items-center gap-3 mb-4">
              <span className="text-2xl font-bold tracking-wider bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">
                AV
              </span>
              <span className="font-bold text-base text-white">
                Amirreza <span className="font-normal text-[#8E99C0]">Vision</span>
              </span>
            </a>
            <p className="text-sm text-[#8E99C0] leading-relaxed max-w-xs mb-5">
              {t.footer.tag}
            </p>
            <div className="flex gap-3">
              <a
                href="#top"
                aria-label="Instagram"
                className="w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-[#8E99C0] hover:text-white hover:border-blue-400/50 hover:bg-blue-500/15 transition"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5.4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="4.2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <nav className="flex flex-col gap-2.5" aria-label="Quick links">
            <b className="text-xs font-extrabold tracking-[0.14em] uppercase text-blue-300 mb-1">
              {t.footer.quick}
            </b>
            <a href="#top" className="text-sm text-[#8E99C0] hover:text-white transition">
              {t.nav.home}
            </a>
            <a href="#credibility" className="text-sm text-[#8E99C0] hover:text-white transition">
              {t.nav.about}
            </a>
            <a href="#story" className="text-sm text-[#8E99C0] hover:text-white transition">
              {t.nav.projects}
            </a>
            <a href="#curriculum" className="text-sm text-[#8E99C0] hover:text-white transition">
              {t.nav.skills}
            </a>
            <a href="#contact" className="text-sm text-[#8E99C0] hover:text-white transition">
              {t.nav.contact}
            </a>
          </nav>

          {/* Languages (All 6) */}
          <nav className="flex flex-col gap-2" aria-label="Languages">
            <b className="text-xs font-extrabold tracking-[0.14em] uppercase text-blue-300 mb-1">
              {t.footer.langs}
            </b>
            {LANG_LIST.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onSelectLang(item.code)}
                className={`text-start text-sm transition ${
                  lang === item.code
                    ? "text-white font-semibold"
                    : "text-[#8E99C0] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#6E7A9E]">
          <span>{t.footer.rights}</span>
          <span>{t.footer.made}</span>
        </div>
      </div>
    </footer>
  );
}
