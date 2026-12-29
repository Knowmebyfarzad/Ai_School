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
        if (entries[0].isIntersecting && !started) {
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
        <h2 className="text-3xl sm:text-5xl lg:text-7xl font-semibold text-[#F4F1EA] tracking-[0.08em] rtl:tracking-normal leading-tight">
          AMIRREZA&nbsp;VISION
        </h2>
        <div
          className="w-12 h-px mx-auto my-7 bg-white/20"
          aria-hidden="true"
        />
        <p className="flex items-baseline justify-center gap-2.5 text-sm font-medium text-[#A3A9B8]">
          <b className="text-3xl sm:text-4xl font-semibold tabular-nums text-white">
            <bdi dir="ltr">{count}K</bdi>
          </b>
          <span>{t.vision.followers}</span>
        </p>
        <p className="mt-3 text-xs font-medium text-[#7A8296]">
          {t.vision.ig}
        </p>
        <p className="mt-10 text-base sm:text-lg font-normal text-[#A3A9B8]">
          {t.vision.thanks}
        </p>
      </div>
    </section>
  );
}
