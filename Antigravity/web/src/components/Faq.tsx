"use client";

import { useState } from "react";
import type { LocaleData } from "@/data/i18n";

export default function Faq({ t }: { t: LocaleData }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative py-20 sm:py-28 px-5 sm:px-8"
      style={{
        background: "#07080D",
      }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#D6C7B2] mb-3">
            {t.faq.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.faq.titleStart}{" "}
            <span className="bg-gradient-to-r from-[#F5EFE6] to-[#94A3B8] bg-clip-text text-transparent">
              {t.faq.titleAccent}
            </span>
          </h2>
        </div>

        <div className="flex flex-col gap-3.5">
          {t.faq.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? "bg-[#090F24]/90 border-blue-400/35 shadow-[0_14px_34px_rgba(2,4,14,0.5)]"
                    : "bg-white/[0.02] border-white/[0.07] hover:border-white/15"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start"
                >
                  <span className="font-semibold text-sm sm:text-base text-white">
                    {item.q}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full border border-white/15 flex items-center justify-center text-blue-300 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-45 bg-blue-500/20" : ""
                    }`}
                  >
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                      <path
                        d="M8 3v10M3 8h10"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm text-[#94A3B8] leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
