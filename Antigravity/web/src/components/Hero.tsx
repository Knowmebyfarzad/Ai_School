"use client";

import DustParticles from "./DustParticles";
import type { LocaleData } from "@/data/i18n";

interface HeroProps {
  t: LocaleData;
}

export default function Hero({ t }: HeroProps) {
  return (
    <section
      id="top"
      className="relative min-h-[calc(100vh-74px)] flex flex-col justify-between overflow-hidden bg-[#030712]"
    >
      {/* Ambient Radial Glow + Volumetric Beam + Cosmic Dust */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 72% 45%, rgba(37, 99, 235, 0.24) 0%, rgba(7, 16, 42, 0.72) 45%, #030712 78%)",
        }}
      />
      <div className="vision-beam opacity-70" aria-hidden="true" />
      <DustParticles count={26} bottomFocus={false} />
      <DustParticles count={20} bottomFocus={true} />

      {/* Main Hero Grid */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-12 my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Text & Stats */}
        <div className="lg:col-span-6 flex flex-col items-start space-y-6">
          {/* Pill Tag */}
          <div
            className="anim-up glass-pill px-4 py-1.5 rounded-full flex items-center gap-2.5 text-xs text-blue-200 border border-blue-500/30"
            style={{ animationDelay: "0.06s" }}
          >
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse shadow-[0_0_10px_#60a5fa]" />
            <span className="tracking-wide">{t.hero.pill}</span>
          </div>

          {/* Main Title */}
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold hero-title-grad leading-[1.08] tracking-tight flex flex-col">
              <span className="anim-up" style={{ animationDelay: "0.14s" }}>
                {t.hero.line1}
              </span>
              <span className="anim-up" style={{ animationDelay: "0.24s" }}>
                {t.hero.line2}
              </span>
            </h1>
            <p
              className="anim-up text-2xl sm:text-3xl font-light text-blue-100/90 tracking-wide pt-1"
              style={{ animationDelay: "0.34s" }}
            >
              {t.hero.role}
            </p>
          </div>

          {/* Description with accent line */}
          <div
            className="anim-up flex items-stretch gap-4 pt-1"
            style={{ animationDelay: "0.42s" }}
          >
            <div className="w-[2px] bg-gradient-to-b from-blue-400 via-blue-500/60 to-transparent rounded-full shrink-0" />
            <p className="text-gray-300 text-base sm:text-lg max-w-lg font-light leading-relaxed">
              {t.hero.quote}
            </p>
          </div>

          {/* Stats Counter Row */}
          <div
            className="anim-up grid grid-cols-3 gap-6 pt-8 w-full max-w-lg border-t border-white/10 mt-2"
            style={{ animationDelay: "0.52s" }}
          >
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                100K+
              </div>
              <div className="text-xs text-gray-400 tracking-wide mt-1">
                {t.hero.stat1Label}
              </div>
            </div>
            <div className="relative ps-5 sm:ps-6 border-s border-white/15">
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                500+
              </div>
              <div className="text-xs text-gray-400 tracking-wide mt-1">
                {t.hero.stat2Label}
              </div>
            </div>
            <div className="relative ps-5 sm:ps-6 border-s border-white/15">
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                5+
              </div>
              <div className="text-xs text-gray-400 tracking-wide mt-1">
                {t.hero.stat3Label}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Transparent Portrait + Blue Backlight */}
        <div
          className="anim-up lg:col-span-6 relative flex items-center justify-center"
          style={{ animationDelay: "0.22s" }}
        >
          <div className="relative w-[min(440px,86vw)] flex items-center justify-center">
            <div className="absolute w-72 h-72 sm:w-80 sm:h-80 bg-blue-500/25 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <img
              src="/assets/hero-portrait.png"
              alt="Amirreza Vision"
              className="relative z-10 w-full max-h-[540px] object-contain object-bottom drop-shadow-[0_18px_45px_rgba(3,7,18,0.85)]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, #000 74%, rgba(0,0,0,0.55) 89%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, #000 74%, rgba(0,0,0,0.55) 89%, transparent 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Scroll Down Indicator */}
      <a
        href="#credibility"
        className="relative z-10 flex flex-col items-center justify-center pb-6 pt-2 w-full max-w-7xl mx-auto px-6 group"
      >
        <div className="w-full flex items-center justify-between mb-3">
          <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-white/40 flex-grow" />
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
          <div className="h-[1px] bg-gradient-to-l from-transparent via-white/20 to-white/40 flex-grow" />
        </div>
        <span className="text-[11px] text-gray-400 tracking-widest uppercase group-hover:text-blue-300 transition">
          {t.hero.scrollLabel}
        </span>
      </a>
    </section>
  );
}
