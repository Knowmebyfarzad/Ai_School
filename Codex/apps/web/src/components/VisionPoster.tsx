"use client";

import { useEffect, useRef, useState } from "react";
import DustParticles from "./DustParticles";
import type { LocaleData } from "@/data/i18n";

export default function VisionPoster({ t }: { t: LocaleData }) {
  const ref = useRef<HTMLElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started) {
          started = true;
          const start = performance.now();
          const dur = 1200;
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.round(eased * 100));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="credibility"
      aria-label="100K followers"
      className="relative overflow-hidden min-h-[78vh] flex items-center justify-center py-24 px-6 text-center bg-[#07080D]"
    >
      {/* Soft radial aura & subtle orbital ring to blend seamlessly with Hero above */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 68% 54% at 50% 50%, rgba(148, 163, 184, 0.1) 0%, rgba(15, 18, 28, 0.4) 42%, transparent 72%)",
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(620px,92vw)] aspect-square rounded-full border border-white/[0.06] pointer-events-none"
        aria-hidden="true"
      />
      <div className="vision-beam" aria-hidden="true" />
      <DustParticles count={26} />
      <div className="relative z-10 max-w-4xl mx-auto">
        <h2 className="v-name text-3xl sm:text-5xl lg:text-7xl font-extrabold tracking-[0.13em] leading-tight">
          AMIRREZA&nbsp;VISION
        </h2>
        <div
          className="w-12 h-px mx-auto my-7 bg-gradient-to-r from-transparent via-blue-200/70 to-transparent"
          aria-hidden="true"
        />
        <p className="flex items-baseline justify-center gap-2 text-xs sm:text-sm font-bold tracking-[0.34em] uppercase text-[#AAB4DC]">
          <b className="text-3xl sm:text-4xl font-extrabold tracking-normal text-white">
            {count}K
          </b>
          <span>{t.vision.followers}</span>
        </p>
        <p className="mt-3 text-[11px] font-bold tracking-[0.5em] uppercase text-[#7A84B2]">
          {t.vision.ig}
        </p>
        <p className="mt-10 text-base sm:text-lg font-medium italic text-[#8C95C0]">
          {t.vision.thanks}
        </p>
      </div>
    </section>
  );
}
