"use client";

import { useMemo } from "react";

interface DustProps {
  count?: number;
  bottomFocus?: boolean;
}

export default function DustParticles({ count = 26, bottomFocus = false }: DustProps) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      // Deterministic pseudo-random values to avoid SSR/client hydration mismatch
      const seed1 = ((i * 73 + 19) % 97) / 97;
      const seed2 = ((i * 41 + 37) % 89) / 89;
      const seed3 = ((i * 59 + 11) % 79) / 79;
      const left = (3 + seed1 * 94).toFixed(2);
      const top = bottomFocus
        ? (48 + seed2 * 48).toFixed(2)
        : (10 + seed2 * 82).toFixed(2);
      const size = (1.2 + seed3 * 2.5).toFixed(1);
      const dur = (8 + seed1 * 9).toFixed(1);
      const delay = (seed2 * 10).toFixed(1);
      const opacity = (0.28 + seed3 * 0.52).toFixed(2);
      const dx = Math.round(seed1 * 36 - 18);
      return { left, top, size, dur, delay, opacity, dx };
    });
  }, [count, bottomFocus]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
      {particles.map((p, idx) => (
        <i
          key={idx}
          className="vd"
          style={
            {
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              "--o": p.opacity,
              "--dx": `${p.dx}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
