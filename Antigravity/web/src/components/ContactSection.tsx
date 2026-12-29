"use client";

import type { LocaleData } from "@/data/i18n";

export default function ContactSection({ t }: { t: LocaleData }) {
  return (
    <section
      id="contact"
      className="relative py-20 sm:py-28 px-5 sm:px-8 overflow-hidden bg-[#07080D]"
    >
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-3xl border border-white/10 bg-[#11141C] overflow-hidden p-8 sm:p-14 text-center">
          <div className="relative z-10 flex flex-col items-center space-y-5">
            <p className="text-xs font-medium text-[#D6C7B2]">
              {t.contact.eyebrow}
            </p>

            <h2 className="text-3xl sm:text-5xl font-semibold text-[#F4F1EA] tracking-tight rtl:tracking-normal leading-tight max-w-2xl">
              {t.contact.titleStart}{" "}
              <span className="text-[#D6C7B2]">
                {t.contact.titleAccent}
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {t.contact.desc}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="https://instagram.com/amirrezavision"
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3 rounded-full bg-[#F4F1EA] text-[#07080D] font-semibold text-sm hover:bg-[#D6C7B2] transition-colors"
              >
                {t.contact.ctaIg}
              </a>
              <a
                href="mailto:amirrezakarbaschi@gmail.com"
                className="px-7 py-3 rounded-full border border-white/15 bg-white/[0.04] text-sm font-medium text-white hover:bg-white/10 transition-colors"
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
