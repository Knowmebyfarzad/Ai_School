"use client";

import Link from "next/link";
import DustParticles from "./DustParticles";
import { NAV_PORTFOLIO_LABEL, type Lang, type LocaleData } from "@/data/i18n";

interface HeroProps {
  t: LocaleData;
  lang?: Lang;
}

export default function Hero({ t, lang = "en" }: HeroProps) {
  return (
    <section
      id="top"
      className="relative min-h-[calc(100vh-74px)] flex flex-col justify-between overflow-hidden bg-[#07080D]"
    >
      {/* Subtle Editorial Ambient Glow + Volumetric Beam + Cosmic Dust */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 28%, rgba(214, 199, 178, 0.08) 0%, rgba(148, 163, 184, 0.06) 38%, #07080D 76%)",
        }}
      />
      <div className="vision-beam opacity-50" aria-hidden="true" />
      <DustParticles count={24} bottomFocus={false} />
      <DustParticles count={16} bottomFocus={true} />

      {/* Centered Editorial Hero Content (No Person Portrait) */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-5 sm:px-8 py-14 lg:py-20 my-auto flex flex-col items-center text-center">
        {/* Pill Tag */}
        <div
          className="anim-up glass-pill px-4 py-1.5 rounded-full flex items-center gap-2.5 text-xs text-[#D6C7B2] border border-white/15 mb-7"
          style={{ animationDelay: "0.06s" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#D6C7B2]" aria-hidden="true" />
          <span>{t.hero.pill}</span>
        </div>

        {/* Main Title */}
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-semibold text-[#F4F1EA] leading-[1.06] tracking-tight rtl:tracking-normal flex flex-col items-center">
          <span className="anim-up" style={{ animationDelay: "0.14s" }}>
            {t.hero.line1}
          </span>
          <span className="anim-up" style={{ animationDelay: "0.24s" }}>
            {t.hero.line2}
          </span>
        </h1>

        <p
          className="anim-up text-xl sm:text-2xl lg:text-3xl font-light text-slate-300 tracking-wide mt-4"
          style={{ animationDelay: "0.34s" }}
        >
          {t.hero.role}
        </p>

        {/* Description */}
        <p
          className="anim-up text-slate-400 text-base sm:text-lg max-w-xl font-light leading-relaxed mt-5"
          style={{ animationDelay: "0.42s" }}
        >
          {t.hero.quote}
        </p>

        {/* Primary CTA: View Portfolio */}
        <div
          className="anim-up mt-7 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "0.48s" }}
        >
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#F4F1EA] px-6 py-3 text-sm font-semibold text-[#07080D] transition-all duration-200 hover:bg-[#D6C7B2] active:scale-[0.98]"
          >
            <span>{NAV_PORTFOLIO_LABEL[lang]}</span>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Stats Counter Row */}
        <div
          className="anim-up grid grid-cols-3 gap-6 sm:gap-10 pt-8 w-full max-w-lg border-t border-white/10 mt-10"
          style={{ animationDelay: "0.52s" }}
        >
          <div>
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              <bdi dir="ltr">100K+</bdi>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t.hero.stat1Label}
            </div>
          </div>
          <div className="relative ps-5 sm:ps-6 border-s border-white/15">
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              <bdi dir="ltr">500+</bdi>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t.hero.stat2Label}
            </div>
          </div>
          <div className="relative ps-5 sm:ps-6 border-s border-white/15">
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              <bdi dir="ltr">5+</bdi>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t.hero.stat3Label}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Down Indicator */}
      <a
        href="#credibility"
        className="relative z-10 flex flex-col items-center justify-center pb-6 pt-2 w-full max-w-7xl mx-auto px-6 group"
      >
        <div className="w-full flex items-center justify-between mb-3">
          <div className="h-[1px] bg-gradient-to-r from-transparent via-white/15 to-white/30 flex-grow" />
          <div className="liquid-glass-pill px-3 py-2.5 rounded-full text-white flex items-center justify-center animate-bounce btn-glow mx-6">
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
              <path
                d="M8 3v9M4.5 8.5L8 12l3.5-3.5"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="h-[1px] bg-gradient-to-l from-transparent via-white/15 to-white/30 flex-grow" />
        </div>
        <span className="text-[11px] text-slate-400 tracking-widest uppercase group-hover:text-[#D6C7B2] transition">
          {t.hero.scrollLabel}
        </span>
      </a>
    </section>
  );
}
