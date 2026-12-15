"use client";

import type { LocaleData } from "@/data/i18n";

export default function ContactSection({ t }: { t: LocaleData }) {
  return (
    <section
      id="contact"
      className="relative py-20 sm:py-28 px-5 sm:px-8 overflow-hidden bg-[#07080D]"
    >
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#12141E] via-[#0C0E16] to-[#08090E] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.65)] p-8 sm:p-14 text-center">
          {/* Subtle warm champagne/slate ambient light */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 0%, rgba(214, 199, 178, 0.12) 0%, rgba(148, 163, 184, 0.04) 45%, transparent 72%)",
            }}
          />

          <div className="relative z-10 flex flex-col items-center space-y-5">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#D6C7B2]">
              {t.contact.eyebrow}
            </p>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-2xl">
              {t.contact.titleStart}{" "}
              <span className="bg-gradient-to-r from-[#F5EFE6] via-[#D6C7B2] to-[#94A3B8] bg-clip-text text-transparent">
                {t.contact.titleAccent}
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {t.contact.desc}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3 rounded-full bg-[#D6C7B2] text-[#0B0C12] font-semibold text-sm hover:bg-[#E7DAC7] transition shadow-[0_10px_28px_rgba(214,199,178,0.22)]"
              >
                {t.contact.ctaIg}
              </a>
              <a
                href="mailto:hello@amirrezavision.com"
                className="liquid-glass-pill px-7 py-3 rounded-full text-sm font-medium text-white hover:bg-white/10 transition"
              >
                {t.contact.ctaEmail}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
